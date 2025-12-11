/**********************
 * IMPORTS
 **********************/
import fecthCurrentUser from "../../../scripts/authState.js";
import {
  auth,
  getDoc,
  setDoc,
  doc,
  db,
  updateDoc,
  signOut,
  collection,
  getDocs,
  deleteDoc,
  createUserWithEmailAndPassword,
  query,
  where,
} from "../../../scripts/firebase.js";

import showNotification from "../../../scripts/showNotification.js";

/**********************
 * GLOBAL VARIABLES
 **********************/
let isLoading = false;
const capitalise = (word) => {
  return word[0].toUpperCase() + word.slice(1);
};

let menuItems = document.querySelectorAll(".menu li");
let contentSections = document.querySelectorAll(".content");
let userName = document.querySelector(".user-info span");
let userInfoBlocks = document.querySelectorAll(".info-detail");
let phoneEl = document.querySelector("[data-field='phone']");
let phoneInput = document.querySelector(".phone-input");
let loader = document.querySelector(".loading");
let logoutBtn = document.querySelector(".logout-btn");

let dropdowns = document.querySelectorAll(".custom-dropdown");
let allPhoneInputs = document.querySelectorAll('[name="phone"]');
let studentCardsContainer = document.querySelector(".student-cards-container");

let addTeacherForm = document.querySelector(".add-teacher-form");
let teacherDetails = {};
let teacherDetailsOrder = [
  "name",
  "email",
  "phone",
  "department",
  "subject",
  "qualification",
  "experience",
];

let teacherCardContainer = document.querySelector(".mt-card-container");
let teacherSearchInput = document.querySelector(".mt-input-search");
let teacherSearchDeptInput = document.querySelector(".mt-filter-group input");

let editTeacherContainer = document.querySelector(".edit-teacher-container");
let editTeacherForm = document.querySelector(".edit-teacher-form");
let closeEditTeacherBtn = document.querySelector(
  ".close-edit-teacher-form-btn"
);
let saveTeacherBtn = document.querySelector(".save-teacher-btn");

/**********************
 * AUTH STATE
 **********************/
let currentUser = await fecthCurrentUser();

/**********************
 * INPUT VALIDATION
 **********************/
allPhoneInputs.forEach((input) => {
  input.addEventListener("beforeinput", (e) => {
    if (e.data === null) return;
    if (!/[0-9]/.test(e.data)) {
      e.preventDefault();
    }
  });
  input.addEventListener("input", () => {
    input.value = input.value.replace(/[^0-9]/g, "").slice(0, 10);
  });
});

/**********************
 * MENU NAVIGATION
 **********************/
menuItems.forEach((item) => {
  item.addEventListener("click", async () => {
    menuItems.forEach((i) => i.classList.remove("active"));
    item.classList.add("active");

    let target = item.getAttribute("data-target");
    contentSections.forEach((section) => section.classList.add("hidden"));
    let sectionToShow = document.getElementById(target);

    if (target === "manage-teachers") {
      sectionToShow.classList.remove("hidden");
      teacherCardContainer.innerHTML = "Loading...";
      await init();
    }

    sectionToShow.classList.remove("hidden");
  });
});

/**********************
 * CUSTOM DROPDOWNS
 **********************/
dropdowns.forEach((dropdown) => {
  let hiddenInput = dropdown.querySelector(".hidden-input");
  let selected = dropdown.querySelector(".selected");
  let dropdownBlock = dropdown.querySelector(".dropdown-list");
  let list = dropdown.querySelectorAll(".dropdown-list li");

  selected.addEventListener("click", () => {
    dropdownBlock.style.display =
      dropdownBlock.style.display === "none" ? "block" : "none";
  });

  list.forEach((li) => {
    li.addEventListener("click", () => {
      let placeholder = selected.querySelector("span");
      placeholder.innerText = li.textContent;
      hiddenInput.value = li.textContent;
      hiddenInput.dispatchEvent(new Event("change"));

      dropdownBlock.style.display = "none";
      placeholder.classList.remove("placeholder");
    });
  });

  document.addEventListener("click", (e) => {
    if (!dropdown.contains(e.target)) {
      dropdownBlock.style.display = "none";
    }
  });
});

/**********************
 * PROFILE SECTION
 **********************/
let userInfo = JSON.parse(sessionStorage.getItem("user")) || null;

console.log(userInfo)

console.log(currentUser)

const fetchUserDetails = async () => {
  try {
    if (!userInfo) {
      window.location.href = "/pages/login/login.html";
      return;
    }
    userName.innerText = capitalise(currentUser.name);
    console.log(userInfoBlocks);

    userInfoBlocks.forEach((block) => {

      let field = block.dataset.field;
      console.log(field)
      if (field === "name") {
        block.innerText = capitalise(currentUser.name)
      } else {
        block.innerText = userInfo[field];
      }
    });
  } catch (error) {
    showNotification(error.message);
  }
};

fetchUserDetails();

/************ Edit Phone ************/
let editPhoneBtn = document.querySelector(".phone-edit-btn");
let savePhoneBtn = document.querySelector(".phone-save-btn");

const editPhoneNumber = () => {
  phoneInput.value = userInfo.phone;
  phoneEl.classList.add("hidden");
  phoneInput.classList.remove("hidden");
  editPhoneBtn.classList.add("hidden");
  savePhoneBtn.classList.remove("hidden");
};

const savePhoneNumber = async () => {
  let newPhoneNumber = phoneInput.value;

  if (!newPhoneNumber) {
    showNotification("Phone number cannot be empty");
    return;
  }

  isLoading = true;
  loader.classList.add("show-loading");

  try {
    const userRef = doc(db, "users", currentUser.uid);
    await updateDoc(userRef, { phone: newPhoneNumber });

    isLoading = false;
    loader.classList.remove("show-loading");

    userInfo.phone = newPhoneNumber;
    phoneEl.innerText = newPhoneNumber;

    showNotification("Phone number updated successfully");

    phoneEl.classList.remove("hidden");
    phoneInput.classList.add("hidden");
    editPhoneBtn.classList.remove("hidden");
    savePhoneBtn.classList.add("hidden");
  } catch (error) {
    isLoading = false;
    loader.classList.remove("show-loading");
    showNotification("Failed to update. Please try again.");
  }
};

editPhoneBtn.addEventListener("click", editPhoneNumber);
savePhoneBtn.addEventListener("click", savePhoneNumber);

/**********************
 * LOGOUT
 **********************/
logoutBtn.addEventListener("click", () => {
  signOut(auth)
    .then(() => {
      window.location.href = "/pages/login/login.html";
    })
    .catch((error) => {
      showNotification("Error signing out:", error);
    });
});

/**********************
 * ADD TEACHER
 **********************/
const submitTeacherData = async (e) => {
  e.preventDefault();
  isLoading = true;
  loader.classList.add("show-loading");

  let formData = new FormData(addTeacherForm);

  for (let detail of teacherDetailsOrder) {
    teacherDetails[detail] = formData.get(detail);
  }

  try {
    const userCredential = await createUserWithEmailAndPassword(
      auth,
      teacherDetails.email,
      formData.get("password")
    );

    const uid = userCredential.user.uid;
    const teacherRef = doc(db, "teachers", uid);
    const userRef = doc(db, "users", uid);

    await setDoc(teacherRef, {
      ...teacherDetails,
      slots: [],
      status: "active",
    });

    await setDoc(userRef, {
      ...teacherDetails,
      role: "teacher",
      status: "active",
    });

    isLoading = false;
    loader.classList.remove("show-loading");
    showNotification("Teacher added successfully");
    fetchCompleteData();

    document.querySelectorAll(".selected span").forEach((placeholder) => {
      let text = placeholder.dataset.placeholder;
      placeholder.innerText = text;
      placeholder.classList.add("placeholder");
    });

    addTeacherForm.reset();
  } catch (error) {
    if (error.code === "auth/email-already-in-use") {
      let usercoll = collection(db, "users");
      let q = query(usercoll, where("email", "==", teacherDetails.email));
      let userSnap = await getDocs(q);

      let userDetails = userSnap.docs[0]?.data();
      let finalUserStatus = userDetails.status;
      isLoading = false;
      loader.classList.remove("show-loading");
      showNotification(`Teacher already registred and is ${finalUserStatus}`);
    } else {
      showNotification(`Something went wrong : ${error.message}`);
    }
  }
};

addTeacherForm.addEventListener("submit", submitTeacherData);

/**********************
 * MANAGE TEACHERS
 **********************/
const fetchAllTeachers = async () => {
  let allTeachers = [];
  const collRef = collection(db, "teachers");
  const q = query(collRef, where("status", "==", "active"));

  let snapColl = await getDocs(q);
  snapColl.forEach((doc) => allTeachers.push({ id: doc.id, ...doc.data() }));

  return allTeachers;
};

/******** Display Teachers ********/
const displayTeachers = async () => {
  let finalTeachers = await fetchAllTeachers();

  let allTeacherCards = "";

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

  finalTeachers.forEach((teacher) => {
    allTeacherCards += createTeacherCard(teacher);
  });

  teacherCardContainer.innerHTML = allTeacherCards;

  document
    .querySelectorAll(".edit-delete-btn-group button")
    .forEach((button) => {
      button.addEventListener("click", (e) => {
        let id = e.target.dataset.id;
        if (e.target.innerText === "Update") {
          editTeacher(id);
        } else {
          deleteTeacher(id);
        }
      });
    });
};

/******** Edit Teacher ********/
const editTeacher = async (id) => {
  const teacherRef = doc(db, "teachers", id);
  let teacherToEdit = await getDoc(teacherRef);
  let teacherDetails = teacherToEdit.data();
  editTeacherForm.id = id;

  editTeacherForm.querySelectorAll("input").forEach((input) => {
    let target = input.name;

    if (
      target === "department" ||
      target === "subject" ||
      target === "qualification" ||
      target === "status"
    ) {
      let requiredField = input.nextElementSibling.querySelector("span");
      requiredField.innerText = teacherDetails[target];
    }

    input.value = teacherDetails[target];
  });

  editTeacherContainer.style.display = "block";

  closeEditTeacherBtn.addEventListener("click", () => {
    editTeacherContainer.style.display = "none";
  });
};

/******** Save Teacher Update ********/
const saveTeacherDetails = async (e, id) => {
  e.preventDefault();

  try {
    isLoading = true;
    loader.classList.add("show-loading");

    let teacherDetails = {};
    const formData = new FormData(editTeacherForm);

    for (let detail of teacherDetailsOrder) {
      teacherDetails[detail] = formData.get(detail);
    }

    console.log(teacherDetails);

    let teacherRef = doc(db, "teachers", id);
    let userRef = doc(db, "users", id);
    await updateDoc(teacherRef, {
      ...teacherDetails,
    });
    await updateDoc(userRef, {
      ...teacherDetails,
    });

    await init();
    editTeacherContainer.style.display = "none";

    isLoading = false;
    loader.classList.remove("show-loading");
    showNotification("Details saved successfully");
  } catch (error) {
    isLoading = false;
    loader.classList.remove("show-loading");
    showNotification("something went wrong:" + error.message);
  }
};

saveTeacherBtn.addEventListener("click", (e) => {
  let id = saveTeacherBtn.closest(".edit-teacher-form").id;
  saveTeacherDetails(e, id);
});

/******** Delete Teacher ********/
const deleteTeacher = async (id) => {
  isLoading = true;
  loader.classList.add("show-loading");

  try {
    const teacherRef = doc(db, "teachers", id);
    const userRef = doc(db, "users", id);
    await updateDoc(teacherRef, { status: "inactive" });
    await updateDoc(userRef, { status: "inactive" });

    await init();

    isLoading = false;
    loader.classList.remove("show-loading");
    showNotification("Teacher deleted successfully");
    fetchCompleteData();
  } catch (error) {
    isLoading = false;
    loader.classList.remove("show-loading");
    showNotification(error.message);
  }
};

/******** Create Teacher Card ********/
const createTeacherCard = (card) => {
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
  } = card;

  let teacherInitial =
    name
      .split(" ")
      .map((word) => word[0].toUpperCase())
      .join("") || name.slice(0, 1).toUpperCase();

  return `
  <div class="card">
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
    <div class="edit-delete-btn-group">
      <button data-id=${id}>Update</button>
      <button data-id=${id}>Delete</button>
    </div>
  </div>`;
};

/**********************
 * SEARCH LISTENERS
 **********************/
teacherSearchInput.addEventListener("input", displayTeachers);
teacherSearchDeptInput.addEventListener("change", displayTeachers);

//approve students

let studentsToBeApproved = [];

const fetchStudentsToBeApproved = async () => {
  const ref = collection(db, "students");
  const q = query(ref, where("status", "==", "pending"));
  const studentSnap = await getDocs(q);
  studentSnap.forEach((snap) => studentsToBeApproved.push(snap.data()));
};

const approveStudent = async (id) => {
  isLoading = true;
  loader.classList.add("show-loading");
  try {
    let stuRef = doc(db, "students", id);
    let userRef = doc(db, "users", id);
    await updateDoc(stuRef, { status: "approved" });
    await updateDoc(userRef, { status: "approved" });
    studentsToBeApproved = studentsToBeApproved.filter(
      (student) => student.id !== id
    );
    displayStudentsToBeApproved();
    isLoading = false;
    loader.classList.remove("show-loading");
    showNotification("Student approved successfully");
    fetchCompleteData();
  } catch (error) {
    isLoading = false;
    loader.classList.remove("show-loading");
    showNotification("Error approving student" + ":" + error.message);
  }
};

const rejectStudent = async (id) => {
  isLoading = true;
  loader.classList.add("show-loading");
  try {
    let stuRef = doc(db, "students", id);
    let userRef = doc(db, "users", id);

    await deleteDoc(stuRef);
    await updateDoc(userRef, { status: "rejected" });
    studentsToBeApproved = studentsToBeApproved.filter(
      (student) => student.id !== id
    );
    displayStudentsToBeApproved();
    isLoading = false;
    loader.classList.remove("show-loading");
    showNotification("Student rejected successfully");
    fetchCompleteData();
  } catch (error) {
    isLoading = false;
    loader.classList.remove("show-loading");
    showNotification("Error rejecting student" + ":" + error.message);
  }
};
const createStudentCard = (student) => {
  let { name, email, phone, rollNumber, department, status } = student;
  let studentCard = document.createElement("div");
  studentCard.className = "student-card";
  studentCard.innerHTML = `
  <div class="student-header">
  <h3 class="student-name">${capitalise(name)}</h3>
  <p> ${department}</p>
  </div>
  <div class="student-details">
  <p><strong>Roll No:</strong> ${rollNumber}</p>

  <p><strong>Email:</strong> ${email}</p>
  <p><strong>Phone:</strong> ${phone}</p>
  </div>

  <div class="action-buttons">
    <button data-id="${student.id}" class="approve-btn">Approve</button>
    <button data-id="${student.id}" class="reject-btn">Reject</button>
  </div>
</div>
`;

  studentCard.addEventListener("click", (e) => {
    if (e.target.classList.contains("approve-btn")) {
      approveStudent(e.target.dataset.id);
    }
    if (e.target.classList.contains("reject-btn")) {
      rejectStudent(e.target.dataset.id);
    }
  });
  studentCardsContainer.append(studentCard);
};

const displayStudentsToBeApproved = () => {
  studentCardsContainer.innerHTML = "";
  if (!studentsToBeApproved.length) {
    studentCardsContainer.innerHTML = "<p>No Students pending for approval</p>";
  } else {
    studentsToBeApproved.forEach((student) => createStudentCard(student));
  }
};

//dashboard cards data

const dashboardStats = {
  totalTeachers: document.getElementById("totalTeachers"),
  activeTeachers: document.getElementById("activeTeachers"),
  inactiveTeachers: document.getElementById("inactiveTeachers"),
  pendingStudents: document.getElementById("pendingStudents"),
  approvedStudents: document.getElementById("approvedStudents"),
  rejectedStudents: document.getElementById("rejectedStudents"),
};

let dashboardCards = document.querySelector(".dashboard-cards");
let dashBoardCardsLoading = document.querySelector(".dashboard-cards-loading");
const fetchCompleteData = async () => {
  dashboardCards.style.display = "none";
  dashBoardCardsLoading.style.display = "block";
  try {
    const teacherColl = collection(db, "teachers");
    const studentColl = collection(db, "students");
    const userColl = collection(db, "users");

    let teacherSnap = await getDocs(teacherColl);
    let studentSnap = await getDocs(studentColl);
    let userSnap = await getDocs(userColl);

    let totalTeachers = teacherSnap.docs.map((snap) => snap.data());
    let activeTeachers = totalTeachers.filter(
      (teacher) => teacher.status === "active"
    );
    let inactiveTeachers = totalTeachers.filter(
      (teacher) => teacher.status === "inactive"
    );

    let allStudents = userSnap.docs.map((snap) => snap.data());
    let pendingStudents = allStudents.filter(
      (student) => student.status === "pending"
    );
    let approvedStudents = allStudents.filter(
      (student) => student.status === "approved"
    );
    let rejectedStudents = allStudents.filter(
      (student) => student.status === "rejected"
    );

    let allData = {
      totalTeachers,
      activeTeachers,
      inactiveTeachers,
      pendingStudents,
      approvedStudents,
      rejectedStudents,
    };
    for (let stat in dashboardStats) {
      dashboardStats[stat].innerText = allData[stat].length;
    }
    dashboardCards.style.display = "grid";
    dashBoardCardsLoading.style.display = "none";
  } catch (error) {}
};

await fetchCompleteData();

/**********************
 * INIT
 **********************/
const init = async () => {
  await fetchAllTeachers();
  displayTeachers();
};

init();

const studentsData = async () => {
  await fetchStudentsToBeApproved();
  displayStudentsToBeApproved();
};

studentsData();
