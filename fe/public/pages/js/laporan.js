// Riwayat dan formulir laporan terhubung ke backend.
$(function () {
  const data = window.NucleoData;
  const $tbody = $("#reportHistoryBody");
  const $form = $("#reportForm");
  const $message = $("#formMessage");
  const $toggle = $("#toggleReportForm");
  const $aiButton = $("#draftWithAi");
  const $aiStatus = $("#aiDraftStatus");

  const formatDate = window.NucleoUtils.formatDate;
  function renderReports(reports) {
    data.reports = reports;
    $tbody.empty();
    reports.forEach(function (report) {
      const $row = $("<tr>").addClass("border-b border-slate-200");
      [report.id, report.category, formatDate(report.date)].forEach(function (value) {
        $("<td>").addClass("p-4").text(value).appendTo($row);
      });
      const reviewed = report.status === "Ditinjau";
      const $badge = $("<span>").addClass("rounded-full px-3 py-1 text-sm")
        .addClass(reviewed ? "bg-green-100 text-green-800" : "bg-amber-100 text-amber-800")
        .text(report.status);
      $("<td>").addClass("p-4").append($badge).appendTo($row);
      $tbody.append($row);
    });
    $("#reportTotalCount").text(reports.length);
    $("#reportReviewedCount").text(reports.filter((r) => r.status === "Ditinjau").length);
    $("#reportPendingCount").text(reports.filter((r) => r.status !== "Ditinjau").length);
  }
  function showMessage(message, isError) {
    $message.removeClass("hidden bg-green-50 text-green-800 bg-red-50 text-red-800")
      .addClass(isError ? "bg-red-50 p-4 text-red-800" : "bg-green-50 p-4 text-green-800")
      .text(message);
  }

  $toggle.on("click", function () {
    $form.stop(true, true).slideToggle(200);
    const expanded = $(this).attr("aria-expanded") === "true";
    $(this).attr("aria-expanded", String(!expanded)).text(expanded ? "Tampilkan Form" : "Sembunyikan Form");
  });

  $aiButton.on("click", async function () {
    const description = $("#description").val().trim();
    if (description.length < 10) {
      $aiStatus.removeClass("hidden bg-red-50 text-red-800").addClass("bg-amber-50 text-amber-900")
        .text("Tulis deskripsi minimal 10 karakter terlebih dahulu.");
      return;
    }
    $aiButton.prop("disabled", true).text("Menyusun draf...");
    $aiStatus.removeClass("hidden bg-amber-50 text-amber-900 bg-red-50 text-red-800 bg-green-50 text-green-900")
      .addClass("bg-slate-50 text-slate-700").text("Mengirim deskripsi ke layanan AI...");
    try {
      const draft = await data.request("/ai/report-draft", {
        method: "POST", body: JSON.stringify({ description })
      });
      $("#category").val(draft.category);
      $("#description").val(draft.description);
      $aiStatus.removeClass("bg-slate-50 text-slate-700").addClass("bg-green-50 text-green-900")
        .text(`Draf AI · ${draft.category} · Prioritas usulan: ${draft.priority}. ${draft.summary} Tinjau dan edit kolom di atas sebelum menekan “Buat Laporan”.`);
    } catch (error) {
      $aiStatus.removeClass("bg-slate-50 text-slate-700 bg-green-50 text-green-900 bg-amber-50 text-amber-900")
        .addClass("bg-red-50 text-red-800").text(error.message || "Draf AI gagal dibuat. Periksa koneksi dan coba lagi.");
    } finally {
      $aiButton.prop("disabled", false).text("Bantu susun draf dengan AI");
    }
  });

  $form.on("submit", async function (event) {
    event.preventDefault();
    const report = {
      id: $("#reportId").val().trim(),
      category: $("#category").val(),
      date: $("#reportDate").val(),
      status: $("#reportStatus").val(),
      description: $("#description").val().trim()
    };
    if (!window.NucleoUtils.validateReport(report)) {
      showMessage("Semua kolom wajib diisi.", true);
      return;
    }
    try {
      await data.request("/reports", { method: "POST", body: JSON.stringify(report) });
      renderReports(await data.request("/reports"));
      this.reset();
      showMessage("Laporan berhasil disimpan.", false);
      $form.stop(true, true).slideUp(200);
      $toggle.attr("aria-expanded", "false").text("Tampilkan Form");
    } catch (error) {
      showMessage(error.message || "Laporan gagal disimpan. Pastikan backend berjalan.", true);
    }
  });

  data.request("/reports").then(renderReports).catch(() => renderReports(data.reports));
});
