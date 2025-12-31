import fetchCurrentUser from "../../../scripts/authState.js";
import { db, doc, getDoc } from "../../../scripts/firebase.js";

const viewAllAppointments = async () => {
  const capitalise = (word) => word[0].toUpperCase() + word.slice(1);
  let allAppContainer = document.querySelector(".all-app-container");

  const user = await fetchCurrentUser();

  const cardsContainers = {
    pending: document.querySelector(".pending-cards"),
    approved: document.querySelector(".approved-cards"),
    cancelled: document.querySelector(".cancelled-cards"),
  };

  let allDivs = allAppContainer.querySelectorAll(".cards");

  const teacherRef = doc(db, "teachers", user.uid);
  const teacherSnap = await getDoc(teacherRef);
  const allSlots = teacherSnap.data().slots || [];

  let finalData = [];

  for (let slot of allSlots) {
    if (!slot.bookedStudents) {
      break;
    }
    for (let app of slot.bookedStudents) {
      finalData.push({
        studentId: app.id,
        status: app.status,
        slotId: slot.id,
        date: slot.date,
        startTime: slot.startTime,
        endTime: slot.endTime,
      });
    }
  }

  let allStudentData = await Promise.all(
    finalData.map(async (item) => {
      let snap = await getDoc(doc(db, "students", item.studentId));
      return { studentInfo: snap.data(), slotInfo: item };
    })
  );

  const createCard = (app) => {
    let { name, department, rollNumber } = app.studentInfo;
    let { date, startTime, endTime, status } = app.slotInfo;

    let studentCard = document.createElement("div");
    studentCard.classList.add("student-card");
    studentCard.innerHTML = `
    <div class="student-header">
          <p class="student-name">${capitalise(name)}</p>
          <p>Roll No: ${rollNumber}</p>
          <p>Department: ${department}</p>
        </div>

        <div class="slot-details">
          <p><span>Date:</span> ${date}</p>
          <p><span>Slot:</span> ${startTime} - ${endTime}</p>
          <p class=${status}><span>Status:</span> ${status
      .split("")
      .map((char, i) => (i === 0 ? char.toUpperCase() : char))
      .join("")}</p>
        </div>`;

    cardsContainers[status].append(studentCard);
  };

  const displayCards = (status) => {
    console.log(allStudentData);

    Object.values(cardsContainers).forEach((c) => (c.innerHTML = ""));

    if (allStudentData.length <= 0) {
      Object.keys(cardsContainers).forEach((c) => {
        let div = cardsContainers[c];
        div.innerHTML = `<p>No ${c} appointments found..</p>`;
      });
    } else {
      let filteredData = allStudentData.filter(
        (item) => item.slotInfo.status === status
      );

      if (filteredData.length === 0) {
        cardsContainers[
          status
        ].innerHTML = `<p>No ${status} appointments found..</p>`;
      } else {
        filteredData.forEach((card) => createCard(card));
      }
    }
  };

  allAppContainer.addEventListener("click", (e) => {
    if (e.target.classList.contains("pending-app-title")) {
      let filtered = finalData.filter;
      displayCards("pending");
      toggleAccordion("pending");
    }
    if (e.target.classList.contains("approved-app-title")) {
      displayCards("approved");
      toggleAccordion("approved");
    }
    if (e.target.classList.contains("cancelled-app-title")) {
      displayCards("cancelled");
      toggleAccordion("cancelled");
    }
  });

  const toggleAccordion = (status) => {
    let target = cardsContainers[status];

    allDivs.forEach((div) => {
      if (div === target) {
        div.classList.toggle("show");
      } else {
        div.classList.remove("show");
      }
    });
  };
};

export default viewAllAppointments;
