let loader = document.querySelector(".loading");
let isLoading = false;

const showLoader = () => {
  isLoading = true;
  loader.classList.add("show-loading");
};

const hideLoader = () => {
  isLoading = false;
  loader.classList.remove("show-loading");
};

export { showLoader, hideLoader };
