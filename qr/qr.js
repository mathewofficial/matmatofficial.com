document.getElementById("create").onsubmit = (e) => {
  e.preventDefault();
  const error = document.getElementById("error");
  error.textContent = "";
  let qr;
  try {
    qrcode.stringToBytes = qrcode.stringToBytesFuncs["UTF-8"];
    qr = qrcode(0, "M");
    qr.addData(document.getElementById("text").value.trim());
    qr.make();
  } catch {
    return (error.textContent = "That text is too long for a QR code.");
  }
  const size = 10, margin = 4, count = qr.getModuleCount();
  const canvas = document.getElementById("code");
  canvas.width = canvas.height = (count + margin * 2) * size;
  const g = canvas.getContext("2d");
  g.fillStyle = "#fff";
  g.fillRect(0, 0, canvas.width, canvas.height);
  g.fillStyle = "#000";
  for (let row = 0; row < count; row++)
    for (let col = 0; col < count; col++)
      if (qr.isDark(row, col)) g.fillRect((col + margin) * size, (row + margin) * size, size, size);
  document.getElementById("download").href = canvas.toDataURL();
  document.getElementById("output").hidden = false;
};
