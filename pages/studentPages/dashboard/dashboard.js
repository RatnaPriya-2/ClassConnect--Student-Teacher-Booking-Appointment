import fetchCurrentUser from "../../../scripts/authState.js";
import { db, doc, getDoc } from "../../../scripts/firebase.js";

const dashboard = async () => {
  const capitalise = (word) => {
    return word[0].toUpperCase() + word.slice(1);
  };
  const loader = document.getElementById("dashboardLoader");
  const content = document.getElementById("dashboardContent");

  // Show loader, hide content
  loader.classList.remove("hidden");
  content.classList.add("hidden");

  const fetchData = async () => {
    const user = await fetchCurrentUser();

    let todayList = document.querySelector(".today-list");
    const studentRef = doc(db, "students", user.uid);

    const studentSnap = await getDoc(studentRef);
    const allAppointments = studentSnap.data().appointments || [];

    // -------------------------------
    // 1️⃣ METRICS SUMMARY SECTION
    // -------------------------------

    const statsData = {
      totalAppts: 0,
      pendingAppts: 0,
      approvedAppts: 0,
      cancelledAppts: 0,
    };

    for (let app of allAppointments) {
      statsData[app.status + "Appts"] += 1;
    }

    statsData.totalAppts =
      allAppointments.filter((app) => app.status !== "cancelled").length || 0;

    Object.keys(statsData).forEach(
      (key) => (document.querySelector(`#${key}`).innerText = statsData[key])
    );

    // -------------------------------
    // 2️⃣ TODAY'S APPOINTMENTS
    // -------------------------------

    let teacherIds = [];
    let slotIds = [];
    let teacherData = [];
    let slotData = {};

    for (let app of allAppointments) {
      teacherIds.push(app.teacherId);
      slotIds.push(app.slotId);
    }

    await Promise.all(
      teacherIds.map(async (id) => {
        let snap = await getDoc(doc(db, "teachers", id));
        teacherData[id] = snap.data();
      })
    );

    for (let teacher in teacherData) {
      for (let slot of teacherData[teacher].slots)
        slotData[slot.id] = {
          date: slot.date,
          startTime: slot.startTime,
          endTime: slot.endTime,
        };
    }

    let finalData = [];

    for (let app of allAppointments) {
      finalData.push({
        teacherData: teacherData[app.teacherId],
        slotData: slotData[app.slotId],
        status: app.status,
      });
    }

    let todaysAppointments = [];

    let todayStr = new Date().toLocaleDateString();

    for (let app of finalData) {
      if (new Date(app.slotData.date).toLocaleDateString() === todayStr) {
        todaysAppointments.push(app);
      }
    }

    const createTodaysApp = (app) => {
      const li = document.createElement("li");
      li.classList.add("today-item");
      li.innerHTML = `<div>
          <p class="teacher-name">${capitalise(app.teacherData.name)}</p>
          <p class="appt-time">${app.slotData.startTime} – ${
        app.slotData.endTime
      }</p>
        </div>
        <span class="status-badge pending">${capitalise(app.status)}</span>`;

      todayList.append(li);
    };

    if (todaysAppointments.length === 0) {
      todayList.innerHTML = `<p class="empty-msg" id="noToday">No appointments scheduled for today.</p>`;
    } else {
      todayList.innerHTML = "";
      todaysAppointments.forEach((app) => createTodaysApp(app));
    }

    // -------------------------------
    // 3️⃣ UPCOMING SLOTS (Next 3 days)
    // -------------------------------

    const today = new Date();
    const future = new Date(today);
    future.setDate(future.getDate() + 3);

    let upcomingApps = [];

    for (let app of finalData) {
      let slotDate = new Date(app.slotData.date);
      if (slotDate >= today && slotDate <= future) {
        upcomingApps.push({
          teacherName: capitalise(app.teacherData.name),
          date: app.slotData.date,
          startTime: app.slotData.startTime,
          endTime: app.slotData.endTime,
          status: capitalise(app.status),
        });
      }
    }

    let upComingList = document.querySelector(".upcoming-list");

    let createApp = (app) => {
      let { date, startTime, endTime, teacherName, status } = app;
      let li = document.createElement("li");
      li.classList.add("slot-card");
      li.innerHTML = `
      <span class="teacher-name">${teacherName}</span>
      <span class="slot-date">${date}</span>
        <span class="slot-time">${startTime} - ${endTime}</span>
        <span class="slot-status">${status}</span>
        `;

      upComingList.append(li);
    };

    if (upcomingApps.length === 0) {
      upComingList.innerHTML = `<p class="empty-msg">No upcoming slots.</p>`;
    } else {
      upComingList.innerHTML = "";
      upcomingApps.forEach((app) => createApp(app));
    }
    loader.classList.add("hidden");
    content.classList.remove("hidden");
  };

  fetchData();
};

export default dashboard;
