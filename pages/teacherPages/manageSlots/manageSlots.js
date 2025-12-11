import {
  updateDoc,
  onAuthStateChanged,
  getDoc,
  db,
  doc,
  auth,
  arrayUnion,
  getDocs,
  collection,
} from "../../../scripts/firebase.js";

import showNotification from "../../../scripts/showNotification.js";

// ------------------------------
// GLOBALS
// ------------------------------
const manageSlots = async () => {
  let currentUser = null;
  let isLoading = false;

  let slotDetailsOrder = ["date", "startTime", "endTime", "totalSeats"];

  let cancelSlotBtn = document.querySelector(".cancel-slot-btn");
  let saveSlotBtn = document.querySelector(".save-slot-btn");
  let loader = document.querySelector(".loading");
  let addSlotBtn = document.querySelector(".add-slot-btn");
  let slotModal = document.querySelector(".slot-modal-container");
  let slotForm = document.querySelector(".slot-modal");
  let slotsGroupContainer = document.querySelector(".slots-group-container");

  // ------------------------------
  // LOADER HELPERS
  // ------------------------------
  const showLoader = () => {
    isLoading = true;
    loader.classList.add("show-loading");
  };

  const hideLoader = () => {
    isLoading = false;
    loader.classList.remove("show-loading");
  };

  // ------------------------------
  // AUTHENTICATION
  // ------------------------------
  const fetchUser = () => {
    return new Promise((resolve) => {
      onAuthStateChanged(auth, (user) => {
        if (!user) {
          window.location.href = "/pages/login.html";
          return;
        }
        currentUser = user;
        resolve(user);
      });
    });
  };

  // ------------------------------
  // SAVE SLOT
  // ------------------------------
  const saveSlot = async (e) => {
    e.preventDefault();
    showLoader();

    let slotDetails = {
      id: crypto.randomUUID(),
      status: "available",
      bookedStudents: [],
    };
    let formData = new FormData(slotForm);

    for (let detail of slotDetailsOrder) {
      slotDetails[detail] = formData.get(detail);
    }

    try {
      let teacherRef = doc(db, "teachers", currentUser.uid);

      await updateDoc(teacherRef, {
        slots: arrayUnion({ ...slotDetails }),
      });

      slotForm.reset();
      hideLoader();
      slotModal.style.display = "none";
      showNotification("Slot added successfully");
      fetchAllSlots();
    } catch (error) {
      hideLoader();
      showNotification("Something went wrong: " + error.message);
    }
  };

  // ------------------------------
  // GET SLOTS
  // ------------------------------
  const getAvailableSlots = async () => {
    let teacherRef = doc(db, "teachers", currentUser.uid);
    let teacherSnap = await getDoc(teacherRef);

    return teacherSnap.data().slots || [];
  };

  // ------------------------------
  // CREATE UI CARD
  // ------------------------------
  const createSlotCard = (slot) => {
    let { date, slots } = slot;
    console.log(slots);

    return `
    <div class="slots-group">
      <p class="slots-group-date">${date}</p>
      <ul class="slots-group-items">
        ${slots
          .map(
            (slot) => `
            <li class="slot-item">
            <div class="slot-time-group">
             <p class="slot-item-time">${slot.startTime} - ${slot.endTime}</p>
              <button class="slot-item-delete-btn" id="${
                slot.id
              }">Delete</button></div>
              <p><span>Total seats:</span> ${slot.totalSeats}</p>
            <p><span>Seats available:</span> ${
              slot.totalSeats -
              slot.bookedStudents.filter((app) => app.status !== "cancelled")
                .length
            }</p>
            </li>
            `
          )
          .join("")}
      </ul>
    </div>
  `;
  };

  // ------------------------------
  // DELETE SLOT
  // ------------------------------
  const deleteSlot = async (id) => {
    showLoader();
    let currentSlots = await getAvailableSlots();
    let teacherRef = doc(db, "teachers", currentUser.uid);
    let studentsRef = collection(db, "students");
    let studentsSnap = await getDocs(studentsRef);

    let allStudents = studentsSnap.docs.map((student) => student.data());

    let bookedSlot = allStudents.find((student) =>
      student.appointments?.some((slot) => slot.slotId === id)
    );

    if (bookedSlot) {
      hideLoader();
      showNotification("Cannot delete this slot. Students have booked it.");
      return;
    }

    let remainingSlots = currentSlots.filter((slot) => slot.id !== id);

    await updateDoc(teacherRef, { slots: remainingSlots });
    hideLoader();
    showNotification("Slot deleted successfully");
    fetchAllSlots();
  };

  // ------------------------------
  // FETCH + DISPLAY ALL SLOTS
  // ------------------------------
  const fetchAllSlots = async () => {
    let allSlots = await getAvailableSlots();
    let sortedSlots = {};

    for (let slot of allSlots) {
      if (!sortedSlots[slot.date]) {
        sortedSlots[slot.date] = [];
      }

      sortedSlots[slot.date].push({
        id: slot.id,
        startTime: slot.startTime,
        endTime: slot.endTime,
        totalSeats: slot.totalSeats,
        bookedStudents: slot.bookedStudents || [],
      });
    }

    let finalSlots = Object.keys(sortedSlots).map((date) => ({
      date,
      slots: sortedSlots[date],
    }));

    if (!allSlots.length) {
      slotsGroupContainer.innerHTML = `<p>No added slots..</p>`;
    } else {
      slotsGroupContainer.innerHTML = finalSlots
        .map((slot) => createSlotCard(slot))
        .join("");
    }
  };

  // ------------------------------
  // EVENT LISTENERS
  // ------------------------------
  addSlotBtn.addEventListener("click", (e) => {
    e.preventDefault();
    slotModal.style.display = "grid";
  });

  saveSlotBtn.addEventListener("click", saveSlot);

  cancelSlotBtn.addEventListener("click", (e) => {
    e.preventDefault();
    slotModal.style.display = "none";
  });

  slotsGroupContainer.addEventListener("click", (e) => {
    if (e.target.classList.contains("slot-item-delete-btn")) {
      deleteSlot(e.target.id);
    }
  });

  // ------------------------------
  // INITIAL LOAD
  // ------------------------------
  const init = async () => {
    slotsGroupContainer.innerHTML = `<p>Loading...</p>`;
    await fetchUser();
    await fetchAllSlots();
  };

  init();
};

export default manageSlots;
