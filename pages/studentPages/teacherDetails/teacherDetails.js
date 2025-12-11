import fecthCurrentUser from "../../../scripts/authState.js";
import showNotification from "../../../scripts/messageNotification.js";

import { showLoader, hideLoader } from "../../../scripts/loaders.js";
import {
  arrayUnion,
  db,
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  updateDoc,
} from "../../../scripts/firebase.js";

const teacherDetails = async (id) => {
  let teacherPage = document.querySelector(".teacher-page");

  let currentUser = await fecthCurrentUser();
  let teacherId = id;
  let isLoading = false;
  // Skeleton loading
  let dataFields = teacherPage.querySelectorAll("[data-target]");
  dataFields.forEach((field) => field.classList.add("skeleton"));

  let slotContainer = document.querySelector(".slot-container");

  const teacherRef = doc(db, "teachers", teacherId);
  const teacherSnap = await getDoc(teacherRef);
  let details = teacherSnap.data();

  let teacherDetailsOrder = [
    "name",
    "email",
    "phone",
    "experience",
    "qualification",
    "department",
    "subject",
  ];
  teacherDetailsOrder.forEach((detail) => {
    document.querySelector(`[data-target=${detail}]`).innerText =
      details[detail];
  });

  dataFields.forEach((field) => field.classList.remove("skeleton"));

  // Only show available slots

  let allSlots = details.slots.filter(
    (slot) => slot.bookedStudents.length < slot.totalSeats
  );

  let mergedSlots = [];
  // Group slots by date

  for (let slot of allSlots) {
    let findSlot = mergedSlots.find((doc) => doc.date === slot.date);
    if (findSlot) {
      findSlot.slots.push({
        id: slot.id,
        startTime: slot.startTime,
        endTime: slot.endTime,
      });
    } else {
      mergedSlots.push({
        date: slot.date,
        slots: [
          { id: slot.id, startTime: slot.startTime, endTime: slot.endTime },
        ],
      });
    }
  }

  // UI creation
  const createSlot = (slot) => {
    let { date, slots } = slot;

    let slotItemDetails = document.createElement("div");
    slotItemDetails.className = "slot-item-details";
    slotItemDetails.innerHTML = `
      <p class="slot-date">${date}</p>
      <div class="slot-timings-container">
        ${slots
          .map(
            (entry) =>
              `<div class="slot-timings">
          <p class="time">
            ${entry.startTime} - ${entry.endTime}
          </p>
          <button class="book-btn" data-id=${entry.id}>Book</button>
        </div>`
          )
          .join("")}
      </div>
    `;
    slotItemDetails.querySelectorAll(".book-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        let slotId = e.target.dataset.id;
        bookAppointment(slotId);
      });
    });
    slotContainer.append(slotItemDetails);
  };

  // Show all merged slots
  const displaySlots = () => {
    mergedSlots.forEach((slot) => createSlot(slot));
  };

  displaySlots();

  const bookAppointment = async (id) => {
    showLoader();
    try {
      const teacherRef = doc(db, "teachers", teacherId);
      const studentRef = doc(db, "students", currentUser.uid);
      const teacherSnap = await getDoc(teacherRef);
      const studentSnap = await getDoc(studentRef);
      let teacherDetails = teacherSnap.data();
      let studentAppointments = studentSnap.data().appointments;

      // Check if student already booked this slot

      const findAppointment = studentAppointments.find(
        (appointment) => appointment.slotId === id
      );

      if (findAppointment) {
        hideLoader();
        showNotification(
          `Slot already booked and is ${findAppointment.status}`
        );
        return;
      }

      let slotsArray = teacherDetails.slots;
      let studentData = { id: currentUser.uid, status: "pending" };

      let requiredSlot = slotsArray.find((slot) => slot.id === id); //returns the reference of the slot object

      // Count only active students (pending or approved)
      let activeStudents = requiredSlot.bookedStudents.filter(
        (s) => s.status !== "cancelled"
      ).length;

      // Stop booking if slot is full
      if (activeStudents >= requiredSlot.totalSeats) {
        hideLoader();
        showNotification("Slot Full");
        return;
      }

      // Add student
      requiredSlot.bookedStudents.push(studentData);

      // Recalculate slot status
      activeStudents = requiredSlot.bookedStudents.filter(
        (s) => s.status !== "cancelled"
      ).length;
      requiredSlot.status =
        activeStudents >= requiredSlot.totalSeats ? "full" : "available";

      //modify the original slot reference so the slotsArray is already updated

      // let final = slotsArray.map((slot) =>
      //   slot.id === id ? { ...requiredSlot } : slot
      // );no need for this as i am updating the original slot object using required slot

      // Update teacher doc
      await updateDoc(teacherRef, { slots: slotsArray });

      let appointmentDetails = {
        teacherId: teacherId,
        slotId: id,
        status: "pending",
      };

      // Update student doc
      await updateDoc(studentRef, {
        appointments: arrayUnion(appointmentDetails),
      });
      hideLoader();
      showNotification("Slot booking sent for Approval, Contact Teacher");
    } catch (error) {
      hideLoader();
      showNotification(error.code);
    }
  };
};

export default teacherDetails;
