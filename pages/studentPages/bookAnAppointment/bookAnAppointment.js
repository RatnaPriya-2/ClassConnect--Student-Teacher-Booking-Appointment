import {
  collection,
  db,
  getDocs,
  query,
  where,
} from "../../../scripts/firebase.js";
import dropdown from "../../../scripts/dropdown.js";

const bookAnAppointment = async () => {
  const capitalise = (word) => {
    return word[0].toUpperCase() + word.slice(1);
  };
  dropdown();
  let container = document.querySelector(".bookAnAppointment");
  let teacherCardContainer = document.querySelector(".baa-card-container");
  let teacherSearchInput = document.querySelector(".baa-input-search");
  console.log(teacherSearchInput);
  let teacherSearchDeptInput = document.querySelector(
    ".baa-filter-group input"
  );

  const fetchAllTeachers = async () => {
    let allTeachers = [];
    const collRef = collection(db, "teachers");
    const q = query(collRef, where("status", "==", "active"));

    let snapColl = await getDocs(q);
    snapColl.forEach((doc) => allTeachers.push({ id: doc.id, ...doc.data() }));

    console.log(allTeachers);

    return allTeachers;
  };

  /******** Create Teacher Card ********/
  const createTeacherCard = (teacher) => {
    console.log(teacher);
    let isFull = teacher.slots?.every((slot) => slot.status === "full");

    let {
      id,
      name,
      department,
      subject,
      email,
      phone,
      qualification,
      experience,
      status,
    } = teacher;

    let teacherInitial =
      name
        .split(" ")
        .map((word) => word[0].toUpperCase())
        .join("") || name.slice(0, 1).toUpperCase();

    const card = document.createElement("div");
    card.className = "card";

    card.innerHTML = `
    <div class="intro-group">
      <div class="initials">${teacherInitial}</div>
      <div class="intro-info">
        <p>${capitalise(name)}</p>
        <p>${department}</p>
        <p>${subject}</p>
      </div>
    </div>
    <div class="details-group">
      <p><strong>Email : </strong>${email}</p>
      <p><strong>Phone : </strong>${phone}</p>
      <p><strong>Experience : </strong>${experience} Years</p>
      <p><strong>Qualification : </strong>${qualification}</p>
    </div>

    <div class="book-an-appointment-btn-group">
      <button data-id=${id} ${
      isFull ? "disabled" : ""
    }>Book an appointment</button>
    </div>
    <div class="${isFull ? "gray-card" : "hidden"}">
      <p>No slots available</p>
    </div>
  `;

    teacherCardContainer.append(card);

    let bookAnAppointmentBtn = card.querySelector(
      ".book-an-appointment-btn-group button"
    );
    bookAnAppointmentBtn.addEventListener("click", () => {
      let teacherId = bookAnAppointmentBtn.dataset.id;
      openTeacherDetailsPage(teacherId);
    });
  };

  /******** Display Teachers ********/
  const displayTeachers = async () => {
    let finalTeachers = await fetchAllTeachers();
    console.log(finalTeachers);

    if (teacherSearchInput.value) {
      finalTeachers = finalTeachers.filter((teacher) =>
        teacher.name
          .toLowerCase()
          .includes(teacherSearchInput.value.trim().toLowerCase())
      );
    }

    if (teacherSearchDeptInput.value) {
      if (teacherSearchDeptInput.value !== "All") {
        finalTeachers = finalTeachers.filter(
          (teacher) => teacher.department === teacherSearchDeptInput.value
        );
      }
    }

    teacherCardContainer.innerHTML = "";

    if (finalTeachers.length === 0) {
      teacherCardContainer.innerHTML = `<p>No teachers found...</p>`;
    } else {
      finalTeachers.forEach((teacher) => {
        createTeacherCard(teacher);
      });
    }
  };

  /**********************
   * SEARCH LISTENERS
   **********************/
  teacherSearchInput.addEventListener("input", displayTeachers);
  teacherSearchDeptInput.addEventListener("change", displayTeachers);

  const init = async () => {
    teacherCardContainer.innerHTML = `<p>Loading...</p>`;
    await displayTeachers();
  };

  init();

  const openTeacherDetailsPage = async (id) => {
    let response = await fetch(
      "/pages/studentPages/teacherDetails/teacherDetails.html"
    );
    let html = await response.text();
    container.innerHTML = html;
    const css = document.querySelector(".tabCss");

    css.href = `/pages/studentPages/teacherDetails/teacherDetails.css`;

    try {
      const module = await import(
        "/pages/studentPages/teacherDetails/teacherDetails.js"
      );
      console.log("Module loaded:", module);
      console.log(module.default);
      module.default(id);
    } catch (e) {
      console.error("Dynamic import failed", e);
    }
  };
};

export default bookAnAppointment;
