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

  const studentRef = doc(db, "students", user.uid);
  const studentSnap = await getDoc(studentRef);
  const allAppointments = studentSnap.data().appointments || [];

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

  console.log(teacherData);

  for (let teacher in teacherData) {
    for (let slot of teacherData[teacher].slots)
      slotData[slot.id] = {
        date: slot.date,
        startTime: slot.startTime,
        endTime: slot.endTime,
      };
  }

  console.log(slotData);

  let finalData = [];

  for (let app of allAppointments) {
    finalData.push({
      teacherData: teacherData[app.teacherId],
      slotData: slotData[app.slotId],
      status: app.status,
    });
  }

  console.log(finalData);
  const createCard = (app) => {
    let { name, department, subject } = app.teacherData;
    let { date, startTime, endTime } = app.slotData;

    let teacherCard = document.createElement("div");
    teacherCard.classList.add("teacher-card");
    teacherCard.innerHTML = `
    <div class="teacher-header">
          <p class="teacher-name">${capitalise(name)}</p>
          <p>Department: ${department}</p>
          <p>Subject: ${subject}</p>
        </div>

        <div class="slot-details">
          <p><span>Date:</span> ${date}</p>
          <p><span>Slot:</span> ${startTime} - ${endTime}</p>
          <p class=${app.status}><span>Status:</span> ${capitalise(
      app.status
    )}</p>
        </div>`;

    cardsContainers[app.status].append(teacherCard);
  };

  const displayCards = (status) => {
    Object.values(cardsContainers).forEach((c) => (c.innerHTML = ""));

    if (finalData.length <= 0) {
      Object.values(cardsContainers).forEach(
        (c) => (c.innerHTML = `<p>No data found..</p>`)
      );
    } else {
      let filteredData = finalData.filter((item) => item.status === status);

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
