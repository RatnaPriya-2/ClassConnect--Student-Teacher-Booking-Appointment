let messageNotification = document.querySelector(".message-notification");

const showNotification = (message) => {
  let messageEl = messageNotification.querySelector("p");
  messageNotification.classList.add("show");
  messageEl.innerText = message;

  setTimeout(() => {
    messageNotification.classList.remove("show");
  }, 2000);
};

export default showNotification;
