(function () {
  document.querySelectorAll('.blog-video').forEach(function (container) {
    var poster = container.querySelector('.blog-video-poster');
    var player = container.querySelector('template').content;

    poster.addEventListener('click', function (event) {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();

      var video = player.querySelector('video');
      container.replaceChildren(player);
      video.focus({ preventScroll: true });
      video.play().catch(function () {
        // The native controls remain available if playback is blocked.
      });
    });
  });
})();
