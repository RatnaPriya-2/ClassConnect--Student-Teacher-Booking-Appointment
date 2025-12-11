/**********************
 * CUSTOM DROPDOWNS
 **********************/

const dropdown = () => {
  let dropdowns = document.querySelectorAll(".custom-dropdown");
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
};

export default dropdown;
