import fetchCurrentUser from "../../../scripts/authState.js";
import { db, doc, getDoc, updateDoc } from "../../../scripts/firebase.js";
import { showLoader, hideLoader } from "../../../scripts/loaders.js";
import showNotification from "../../../scripts/showNotification.js";

const approveCancelAppointment = async () => {
    const capitalise = (word) => word[0].toUpperCase() + word.slice(1);

  let studentCardsContainer = document.querySelector(
    ".student-cards-container"
  );

  studentCardsContainer.innerHTML = `
      <p>Loading ...</p>
  `;
  const user = await fetchCurrentUser();

  const createCard = (student) => {
    let {
      id: studentId,
      name,
      email,
      phone,
      department,
      rollNumber,
    } = student.studentInfo;
    const { slotId, startTime, endTime, date } = student.slotInfo;
    const studentCard = document.createElement("div");
    studentCard.classList.add("student-card");
    studentCard.innerHTML = `
    <div class="student-header">
    <p class="student-name">${capitalise(name)}</p>

      <p><span>Roll No:</span> ${rollNumber}</p>
      <p><span>Department:</span> ${department}</p>
      </div>
      <div class="slot-details">
      <p><span>Date: </span> ${date}</p>
      <p><span>Slot: </span> ${startTime} - ${endTime}</p>
      </div>

       <div class="action-buttons">
        <button class="approve-btn" data-id="${studentId}" data-slot="${slotId}">Approve</button>
        <button class="cancel-btn" data-id="${studentId}" data-slot="${slotId}">Cancel</button>
      </div>`;

    studentCardsContainer.append(studentCard);
  };

  const displayCards = async () => {
    const teacherRef = doc(db, "teachers", user.uid);
    const teacherSnap = await getDoc(teacherRef);

    const slots = teacherSnap.data().slots || [];

    let pendingList = [];

    for (let slot of slots) {
      if (!slot.bookedStudents) continue;

      for (let stu of slot.bookedStudents) {
        if (stu.status === "pending") {
          pendingList.push({
            studentId: stu.id,
            slotId: slot.id,
            date: slot.date,
            startTime: slot.startTime,
            endTime: slot.endTime,
          });
        }
      }
    }

    let finalData = await Promise.all(
      pendingList.map(async (item) => {
        let snap = await getDoc(doc(db, "students", item.studentId));
        return {
          studentInfo: snap.data(),
          slotInfo: { ...item },
        };
      })
    );

    studentCardsContainer.innerHTML = "";
    if (finalData.length <= 0) {
      studentCardsContainer.innerHTML = `<p>No appointments to approve...</p>`;
    }

    finalData.map((data) => createCard(data));
  };

  await displayCards();

  const approveAppointment = async (stuId, sloId) => {
    showLoader();
    try {
      const teacherRef = doc(db, "teachers", user.uid);
      const teacherSnap = await getDoc(teacherRef);
      let slots = teacherSnap.data().slots;

      outerLoop: for (let slot of slots) {
        if (slot.id === sloId) {
          for (let stu of slot.bookedStudents) {
            if (stu.id === stuId) {
              stu.status = "approved";
              let active = slot.bookedStudents.filter(
                (s) => s.status !== "cancelled"
              ).length;

              slot.status = active >= slot.totalSeats ? "full" : "available";

              break outerLoop;
            }
          }
        }
      }
      await updateDoc(teacherRef, { slots: slots });

      const stuRef = doc(db, "students", stuId);
      const studentSnap = await getDoc(stuRef);

      let appointments = studentSnap.data().appointments;

      for (let app of appointments) {
        if (app.slotId === sloId && app.teacherId === user.uid) {
          app.status = "approved";
        }
      }

      await updateDoc(stuRef, { appointments: appointments });
      hideLoader();
      showNotification("Appointment approved");
      studentCardsContainer.innerHTML = "";
      await displayCards();
    } catch (error) {
      hideLoader();
      showNotification(error.code);
    }
  };

  const cancelAppointment = async (stuId, sloId) => {
    showLoader();
    try {
      const teacherRef = doc(db, "teachers", user.uid);
      const teacherSnap = await getDoc(teacherRef);
      let slots = teacherSnap.data().slots;

      outerLoop: for (let slot of slots) {
        if (slot.id === sloId) {
          for (let stu of slot.bookedStudents) {
            if (stu.id === stuId) {
              stu.status = "cancelled";
              let active = slot.bookedStudents.filter(
                (s) => s.status !== "cancelled"
              ).length;

              slot.status = active >= slot.totalSeats ? "full" : "available";

              break outerLoop;
            }
          }
        }
      }
      await updateDoc(teacherRef, { slots: slots });

      const stuRef = doc(db, "students", stuId);
      const studentSnap = await getDoc(stuRef);

      let appointments = studentSnap.data().appointments;

      for (let app of appointments) {
        if (app.slotId === sloId && app.teacherId === user.uid) {
          app.status = "cancelled";
        }
      }

      await updateDoc(stuRef, { appointments: appointments });
      hideLoader();
      showNotification("Appointment cancelled");
      studentCardsContainer.innerHTML = "";
      await displayCards();
    } catch (error) {
      hideLoader();
      showNotification(error.code);
    }
  };

  studentCardsContainer.addEventListener("click", (e) => {
    if (e.target.classList.contains("approve-btn")) {
      let studentId = e.target.dataset.id;
      let slotId = e.target.dataset.slot;
      approveAppointment(studentId, slotId);
    }

    if (e.target.classList.contains("cancel-btn")) {
      let studentId = e.target.dataset.id;
      let slotId = e.target.dataset.slot;
      cancelAppointment(studentId, slotId);
    }
  });
};

export default approveCancelAppointment;
