// Chapter links on episode pages: jump the Spotify player to the chapter and play.
// Without the Spotify script, the links simply open the episode on Spotify at that time.
window.onSpotifyIframeApiReady = function (api) {
  var player = document.getElementById('spotify-player');
  var id = player.src.split('/episode/')[1].split('?')[0];
  var options = { uri: 'spotify:episode:' + id, width: '100%', height: '152' };

  api.createController(player, options, function (controller) {
    var playing = false;
    var target = null; // chapter start still to be reached

    controller.addListener('playback_update', function (e) {
      playing = !e.data.isPaused;
      if (target === null || !playing || e.data.isBuffering) return;
      // The player ignores a seek before it plays, so seek on the first update.
      if (Math.abs(e.data.position / 1000 - target) > 3) controller.seek(target);
      else target = null;
    });

    controller.addListener('ready', function () {
      document.querySelectorAll('.chapter-link').forEach(function (link) {
        link.onclick = function (event) {
          if (event.metaKey || event.ctrlKey || event.shiftKey) return;
          event.preventDefault();
          target = Number(link.dataset.seconds);
          if (playing) controller.seek(target);
          else controller.play();
          controller.iframeElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
        };
      });
    });
    window.episodePlayer = controller;
  });
};
