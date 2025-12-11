import {
  auth,
  db,
  doc,
  getDoc,
  onAuthStateChanged,
  signOut,
} from "../../../scripts/firebase.js";

let menuItems = document.querySelectorAll(".menu li");
let userName = document.querySelector(".user-info span");
let logoutBtn = document.querySelector(".logout-btn");
let allContentSections = document.querySelectorAll("section");

const capitalise = (word) => {
  return word[0].toUpperCase() + word.slice(1);
};

menuItems.forEach((item) => {
  item.addEventListener("click", async () => {
    // Update active class
    menuItems.forEach((i) => i.classList.remove("active"));
    item.classList.add("active");
    allContentSections.forEach((section) => {
      section.classList.add("hidden");
    });

    const target = item.dataset.target;
    console.log(target);
    document.querySelector(`.${target}`).classList.remove("hidden");

    const contentContainer = document.querySelector(`.${target}`);
    console.log(contentContainer);

    try {
      // Fetch HTML for the tab
      const response = await fetch(
        `/pages/studentPages/${target}/${target}.html`
      );
      if (!response.ok) throw new Error("Failed to load section");
      const html = await response.text();

      console.log(contentContainer);

      // Insert HTML
      contentContainer.innerHTML = html;

      const module = await import(`/pages/studentPages/${target}/${target}.js`);
      module.default();

      const oldCss = document.querySelector(".tabCss");
      if (oldCss) oldCss.remove();

      const newCss = document.createElement("link");
      newCss.rel = "stylesheet";
      newCss.className = "tabCss";
      newCss.href = `/pages/studentPages/${target}/${target}.css`;
      document.head.appendChild(newCss);
    } catch (err) {
      contentContainer.innerHTML = `<p>Error loading section: ${err.message}</p>`;
    }
  });
});

const fetchUser = () => {
  onAuthStateChanged(auth, async (user) => {
    let userRef = doc(db, "users", user.uid);
    let userSnap = await getDoc(userRef);
    let userDetails = userSnap.data();
    console.log(userDetails);
    userName.innerText = capitalise(userDetails.name);
  });
};

fetchUser();
const defaultTab = document.querySelector('.menu li[data-target="dashboard"]');
if (defaultTab) defaultTab.click();

logoutBtn.addEventListener("click", () => {
  signOut(auth)
    .then(() => {
      window.location.href = "/pages/login/login.html";
    })
    .catch((error) => {
      showNotification("Error signing out:", error);
    });
});
