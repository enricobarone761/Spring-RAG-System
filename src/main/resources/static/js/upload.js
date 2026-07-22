(function () {
  "use strict";

  const uploadZone = document.getElementById("uploadZone");
  const fileInput = document.getElementById("fileInput");

  if (!uploadZone || !fileInput) return;

  uploadZone.addEventListener("click", () => fileInput.click());

  fileInput.addEventListener("change", async function () {
    if (!this.files?.[0]) return;
    const formData = new FormData();
    formData.append("file", this.files[0]);

    const originalText = uploadZone.innerHTML;
    uploadZone.innerHTML = "<strong>Caricamento...</strong><br>Attendere prego...";
    uploadZone.style.pointerEvents = "none";

    try {
      const res = await fetch("/api/documents/upload", { method: "POST", body: formData });
      alert(res.ok ? "Documento caricato con successo nel VectorStore!" : "Errore durante il caricamento: " + await res.text());
    } catch (err) {
      alert("Errore di rete durante il caricamento.");
      console.error(err);
    } finally {
      uploadZone.innerHTML = originalText;
      uploadZone.style.pointerEvents = "auto";
      fileInput.value = "";
    }
  });

  uploadZone.addEventListener("dragover", e => { e.preventDefault(); uploadZone.style.borderColor = "#FF5A1F"; });
  uploadZone.addEventListener("dragleave", () => { uploadZone.style.borderColor = ""; });
  uploadZone.addEventListener("drop", e => {
    e.preventDefault();
    uploadZone.style.borderColor = "";
    if (e.dataTransfer.files?.length) {
      fileInput.files = e.dataTransfer.files;
      fileInput.dispatchEvent(new Event("change"));
    }
  });
})();
