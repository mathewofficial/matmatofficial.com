// Current year in the footer
document.getElementById("year").textContent = new Date().getFullYear();

// Click a gallery picture to view it full screen; click again or press Esc to close
function closeLightbox() {
  const box = document.querySelector(".lightbox");
  if (box) box.remove();
}

document.querySelectorAll(".gallery img").forEach(function (img) {
  img.addEventListener("click", function () {
    const box = document.createElement("div");
    box.className = "lightbox";
    const big = document.createElement("img");
    big.src = img.src;
    big.alt = img.alt;
    box.appendChild(big);
    box.addEventListener("click", closeLightbox);
    document.body.appendChild(box);
  });
});

document.addEventListener("keydown", function (e) {
  if (e.key === "Escape") closeLightbox();
});
