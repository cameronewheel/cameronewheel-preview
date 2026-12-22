(function () {
  document.querySelectorAll("[data-copy]").forEach(function (block) {
    var textEl = block.querySelector("[data-copy-text]");
    var btn = block.querySelector("[data-copy-btn]");
    var status = block.querySelector("[data-copy-status]");
    if (!textEl || !btn || !status) return;
    btn.addEventListener("click", function () {
      var value = textEl.textContent.trim();
      var failed = function () {
        status.textContent = "Copy didn't work. Select the code above. The shop link still works.";
        var range = document.createRange();
        range.selectNodeContents(textEl);
        var sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
      };
      if (!navigator.clipboard || !navigator.clipboard.writeText) {
        failed();
        return;
      }
      navigator.clipboard.writeText(value).then(function () {
        status.textContent = "Copied CAMERONEWHEEL.";
      }).catch(failed);
    });
  });
})();
