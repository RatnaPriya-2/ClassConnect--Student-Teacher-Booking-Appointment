import {
  collection,
  db,
  doc,
  getDocs,
  query,
  where,
  serverTimestamp,
  setDoc,
} from "../../../scripts/firebase.js";
import dropdown from "../../../scripts/dropdown.js";
import { showLoader, hideLoader } from "../../../scripts/loaders.js";

import fetchCurrentUser from "../../../scripts/authState.js";
import showNotification from "../../../scripts/showNotification.js";

const sendMessages = async () => {
  const capitalise = (word) => word[0].toUpperCase() + word.slice(1);
  let currentUser = await fetchCurrentUser();
  dropdown();

  let teacherCardContainer = document.querySelector(".sm-card-container");
  let teacherSearchInput = document.querySelector(".sm-input-search");
  console.log(teacherSearchInput);
  let teacherSearchDeptInput = document.querySelector(".sm-filter-group input");

  let teacherId = null;

  let messageModal = document.querySelector(".message-modal");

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
    let {
      id,
      name,
      department,
      subject,
      email,
      phone,
      qualification,
      experience,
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

    <div class="send-message-btn">
      <button data-id=${id}
    }>Send Message</button>
    </div>
  `;

    let sendMessageBtn = card.querySelector(".send-message-btn button");

    console.log(teacherId);
    sendMessageBtn.addEventListener("click", (e) => {
      let id = e.target.dataset.id;
      messageModal.classList.add("show-modal");
      handleMessage(id);
    });
    teacherCardContainer.append(card);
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

  //messages
  const sendMessage = async (sId, rId, text) => {
    console.log(sId, rId, text);
    showLoader();
    try {
      const messageId = crypto.randomUUID();
      const messageRef = doc(db, "messages", messageId);

      const message = {
        senderId: sId,
        receiverId: rId,
        messageText: text,
        status: "pending",
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        reply: null,
      };

      await setDoc(messageRef, message);
      hideLoader();
      messageEl.value = "";
      showNotification("Message sent successfully");
      messageModal.classList.remove("show-modal");
    } catch (error) {
      hideLoader();
      console.log(error.message);
      showNotification(error.message);
    }
  };
  let messageEl = document.querySelector(".message-text");
  console.log(messageEl);
  let sendBtn = document.querySelector(".send-btn");
  let cancelBtn = document.querySelector(".cancel-btn");

  const handleMessage = (id) => {
    sendBtn.addEventListener("click", () => {
      sendMessage(currentUser.uid, id, messageEl.value);
    });
    cancelBtn.addEventListener("click", () => {
      messageModal.classList.remove("show-modal");
    });
  };

  console.log(currentUser.uid, teacherId);
};

export default sendMessages;
