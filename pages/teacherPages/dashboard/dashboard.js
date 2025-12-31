import fetchCurrentUser from "../../../scripts/authState.js";
import {
  collection,
  db,
  doc,
  getDoc,
  getDocs,
  query,
  where,
} from "../../../scripts/firebase.js";

const dashboard = async () => {
  const capitalise = (word) => word[0].toUpperCase() + word.slice(1);
  const loader = document.getElementById("dashboardLoader");
  const content = document.getElementById("dashboardContent");

  // Show loader, hide content
  loader.classList.remove("hidden");
  content.classList.add("hidden");

  const fetchData = async () => {
    const user = await fetchCurrentUser();

    let todayList = document.querySelector(".today-list");
    const teacherRef = doc(db, "teachers", user.uid);

    const teacherSnap = await getDoc(teacherRef);
    const allSlots = teacherSnap.data().slots;

    // -------------------------------
    // 1️⃣ METRICS SUMMARY SECTION
    // -------------------------------

    const finalData = {
      totalSlots: allSlots.length,
      pendingAppts: 0,
      approvedAppts: 0,
      cancelledAppts: 0,
    };

    let todaysSlots = [];

    for (let slot of allSlots) {
      if (slot.bookedStudents) {
        for (let app of slot.bookedStudents) {
          finalData[app.status + "Appts"] += 1;
        }
      }
    }

    Object.keys(finalData).forEach(
      (key) => (document.querySelector(`#${key}`).innerText = finalData[key])
    );

    // -------------------------------
    // 2️⃣ TODAY'S APPOINTMENTS
    // -------------------------------
    let todayStr = new Date().toLocaleDateString();
    let studentIdsToday = [];

    // Collect students with today's slots
    for (let slot of allSlots) {
      if (new Date(slot.date).toLocaleDateString() === todayStr) {
        for (let app of slot.bookedStudents) {
          studentIdsToday.push(app.id);
        }
      }
    }

    // Fetch student details

    let studentsInfo = {};

    await Promise.all(
      studentIdsToday.map(async (id) => {
        let snap = await getDoc(doc(db, "students", id));
        let details = snap.data();
        studentsInfo[id] = details;
      })
    );

    // Build todaysSlots array
    for (let slot of allSlots) {
      if (new Date(slot.date).toLocaleDateString() === todayStr) {
        for (let app of slot.bookedStudents) {
          todaysSlots.push({
            studentName: studentsInfo[app.id].name,
            status: app.status,
            startTime: slot.startTime,
            endTime: slot.endTime,
          });
        }
      }
    }

    const pendingMessages = document.querySelector("#pendingMessages");

    let messageRef = collection(db, "messages");
    const q = query(
      messageRef,
      where("receiverId", "==", user.uid),
      where("status", "==", "open")
    );
    const messageSnap = await getDocs(q);
    pendingMessages.innerText = messageSnap.docs.length;

    const createTodaysApp = (slot) => {
      const li = document.createElement("li");
      li.classList.add("today-item");
      li.innerHTML = `<div>
          <p class="student-name">${capitalise(slot.studentName)}</p>
          <p class="appt-time">${slot.startTime} – ${slot.endTime}</p>
        </div>
        <span class="status-badge pending">${capitalise(slot.status)}</span>`;

      todayList.append(li);
    };

    if (todaysSlots.length === 0) {
      todayList.innerHTML = `<p class="empty-msg" id="noToday">No appointments scheduled for today.</p>`;
    } else {
      todayList.innerHTML = "";

      todaysSlots.forEach((slot) => createTodaysApp(slot));
    }

    // -------------------------------
    // 3️⃣ UPCOMING SLOTS (Next 3 days)
    // -------------------------------

    const today = new Date();
    const future = new Date(today);
    future.setDate(future.getDate() + 3);

    let upcomingSlots = [];

    for (let slot of allSlots) {
      let slotDate = new Date(slot.date);
      if (slotDate >= today && slotDate <= future) {
        let bookedStudents = (slot.bookedStudents || []).filter(
          (app) => app.status !== "cancelled"
        ).length;

        upcomingSlots.push({
          date: slot.date,
          startTime: slot.startTime,
          endTime: slot.endTime,
          bookedSeats: bookedStudents,
          availableSeats: slot.totalSeats - bookedStudents,
        });
      }
    }

    let upComingList = document.querySelector(".upcoming-list");

    let createSlot = (slot) => {
      let { date, startTime, endTime, bookedSeats, availableSeats } = slot;
      let li = document.createElement("li");
      li.classList.add("slot-card");
      li.innerHTML = `<p class="slot-date">${date}</p>
        <p class="slot-time">${startTime} - ${endTime}</p>
        <p class="slot-status">Booked - ${bookedSeats}</p>
        <p class="slot-seats">Available - ${availableSeats}</p>`;

      upComingList.append(li);
    };

    if (upcomingSlots.length === 0) {
      upComingList.innerHTML = `<p class="empty-msg">No upcoming slots.</p>`;
    } else {
      upComingList.innerHTML = "";
      upcomingSlots.forEach(createSlot);
    }
    loader.classList.add("hidden");
    content.classList.remove("hidden");
  };

  fetchData();
};

export default dashboard;
