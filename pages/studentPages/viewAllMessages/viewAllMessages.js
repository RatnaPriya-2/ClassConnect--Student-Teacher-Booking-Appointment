import fetchCurrentUser from "../../../scripts/authState.js";
import {
  db,
  doc,
  getDocs,
  collection,
  query,
  where,
  getDoc,
} from "../../../scripts/firebase.js";

const viewAllMessages = async () => {
  const capitalise = (word) => word[0].toUpperCase() + word.slice(1);
  let allAppContainer = document.querySelector(".all-app-container");

  const user = await fetchCurrentUser();

  const cardsContainers = {
    pending: document.querySelector(".pending-messages"),
    replied: document.querySelector(".replied-messages"),
  };

  let allDivs = allAppContainer.querySelectorAll(".cards");

  const msgRef = collection(db, "messages");
  const q = query(msgRef, where("senderId", "==", user.uid));

  const msgSnap = await getDocs(q);
  const allMessages = msgSnap.docs.map((d) => ({ id: d.id, ...d.data() }));

  // --- Extract teacher IDs ---
  const teacherIds = [...new Set(allMessages.map((m) => m.receiverId))];

  // --- Fetch teacher details ---
  const teacherData = {};

  await Promise.all(
    teacherIds.map(async (id) => {
      let teacherSnap = await getDoc(doc(db, "teachers", id));
      teacherData[id] = teacherSnap.exists()
        ? teacherSnap.data()
        : { name: "Unknown Teacher" };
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
      teacherName: teacherData[m.receiverId]?.name || "Unknown Teacher",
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
        <p class="teacher-name">${capitalise(msg.teacherName)}</p>
        <p class="msg-date">${msg.date}</p>
      </div>

      <p class="msg-label">Message:</p>
      <p class="msg-text">${msg.text}</p>

      ${
        msg.reply
          ? `<p class="msg-label">Reply:</p>
          <p class="reply-text">${msg.reply} </p>`
          : ""
      }
    `;

    cardsContainers[msg.status].append(card);
  };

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
};

export default viewAllMessages;
