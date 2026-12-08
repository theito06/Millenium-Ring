document.addEventListener('DOMContentLoaded', function () {
  window.MR.auth.init();
  window.MR.repository.init();
  window.MR.notifications.init();
  window.MR.authModal.init();
  window.MR.header.init();

  window.MR.render.init();
  window.MR.ui.init();

  window.MR.filters.init();
  window.MR.clanDetail.init();
  window.MR.clanForm.init();
  window.MR.bracket.init();
  window.MR.adminPanel.init();
  window.MR.perfil.init();

  window.MR.router.init();
  window.MR.ui.welcome();
});