import fetchCurrentUser from "../../../scripts/authState.js";
import {
  db,
  doc,
  getDocs,
  collection,
  query,
  where,
  getDoc,
  updateDoc,
} from "../../../scripts/firebase.js";

import { showLoader, hideLoader } from "../../../scripts/loaders.js";
import showNotification from "../../../scripts/showNotification.js";

const viewMessages = async () => {
  const capitalise = (word) => word[0].toUpperCase() + word.slice(1);
  let allAppContainer = document.querySelector(".all-app-container");
  let messageModal = document.querySelector(".message-modal");
  let allContainers = document.querySelector(".all-containers");

  const user = await fetchCurrentUser();

  let messageId = null;

  const cardsContainers = {
    pending: document.querySelector(".pending-messages"),
    replied: document.querySelector(".replied-messages"),
  };

  let allDivs = allAppContainer.querySelectorAll(".cards");

  const msgRef = collection(db, "messages");
  console.log(user.uid);
  const q = query(msgRef, where("receiverId", "==", user.uid));

  const msgSnap = await getDocs(q);
  const allMessages = msgSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
  console.log(allMessages);

  console.log(allMessages[0].receiverId === user.uid);

  // --- Extract student IDs ---
  const studentIds = [...new Set(allMessages.map((m) => m.senderId))];

  // --- Fetch student details ---
  const studentData = {};

  await Promise.all(
    studentIds.map(async (id) => {
      let stuSnap = await getDoc(doc(db, "students", id));
      studentData[id] = stuSnap.exists()
        ? stuSnap.data()
        : { name: "Unknown Student" };
    })
  );

  // --- Build final data list ---
  const finalData = allMessages.map((m) => {
    let created =
      m.createdAt && m.createdAt.toDate
        ? m.createdAt.toDate().toLocaleDateString("en-GB")
        : "Date unavailable";

    let updated =
      m.updatedAt && m.updatedAt.toDate
        ? m.updatedAt.toDate().toLocaleDateString("en-GB")
        : null;

    return {
      messageId: m.id,
      studentName: studentData[m.senderId]?.name || "Unknown Student",
      date: created,
      text: m.messageText,
      reply: m.reply || null,
      updatedAt: updated,
      status: m.status,
    };
  });

  const createMessageCard = (msg) => {
    let card = document.createElement("div");
    card.classList.add("message-card");

    card.innerHTML = `
      <div class="msg-header">
        <p class="student-name">${capitalise(msg.studentName)}</p>
        <p class="msg-date">${msg.date}</p>
      </div>

      <p class="msg-label">Message:</p>
      <p class="msg-text">${msg.text}</p>

      ${
        msg.reply
          ? `<p class="msg-label">Reply:</p>
          <p class="reply-text">${msg.reply} </p>`
          : `<button class="reply-to-student-message-btn" data-id=${msg.messageId}>Reply to student message</button>`
      }
    `;

    if (!msg.reply) {
      let replyMessageBtn = card.querySelector(".reply-to-student-message-btn");
      messageId = replyMessageBtn.dataset.id;
      replyMessageBtn.addEventListener("click", () => {
        messageModal.classList.add("show-modal");
      });
    }

    cardsContainers[msg.status].append(card);
  };

  console.log(finalData);

  const displayMessages = (status) => {
    Object.values(cardsContainers).forEach((c) => (c.innerHTML = ""));

    let filteredData = finalData.filter((item) => item.status === status);

    if (filteredData.length === 0) {
      cardsContainers[
        status
      ].innerHTML = `<p>No ${status} messages found..</p>`;
    } else {
      filteredData.forEach((message) => createMessageCard(message));
    }
  };

  allAppContainer.addEventListener("click", (e) => {
    if (e.target.classList.contains("pending-message-title")) {
      displayMessages("pending");
      toggleAccordion("pending");
    }
    if (e.target.classList.contains("replied-message-title")) {
      displayMessages("replied");
      toggleAccordion("replied");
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

  let messageEl = document.querySelector(".message-text");
  let replyBtn = document.querySelector(".reply-btn");
  let cancelBtn = document.querySelector(".cancel-btn");

  const sendReply = async (msgId, text) => {
    showLoader();
    try {
      let messageRef = doc(db, "messages", msgId);

      await updateDoc(messageRef, {
        reply: text,
        status: "replied",
      });
      hideLoader();
      messageEl.value = "";
      showNotification("Reply sent successfully");
      messageModal.classList.remove("show-modal");
      displayMessages("pending");
    } catch (error) {
      hideLoader();
      showNotification(error.message);
    }
  };

  replyBtn.addEventListener("click", () => {
    sendReply(messageId, messageEl.value);
  });
  cancelBtn.addEventListener("click", () => {
    messageModal.classList.remove("show-modal");
  });
};

export default viewMessages;
