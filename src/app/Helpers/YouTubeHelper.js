var YouTubeHelper = {
    extractVideoId: function (input) {
        var raw = String(input || "").trim();
        if (!raw) return "";

        if (/^[a-zA-Z0-9_-]{11}$/.test(raw)) {
            return raw;
        }

        var patterns = [
            /(?:youtube\.com\/watch\?(?:.*&)?v=)([a-zA-Z0-9_-]{11})/,
            /(?:youtu\.be\/)([a-zA-Z0-9_-]{11})/,
            /(?:youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
            /(?:youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/
        ];

        for (var i = 0; i < patterns.length; i++) {
            var match = raw.match(patterns[i]);
            if (match && match[1]) {
                return match[1];
            }
        }

        return "";
    },

    buildWatchUrl: function (videoId) {
        var cleanId = this.extractVideoId(videoId);
        return cleanId ? "https://www.youtube.com/watch?v=" + cleanId : "";
    },

    buildThumbnailUrl: function (videoId) {
        var cleanId = this.extractVideoId(videoId);
        return cleanId ? "https://img.youtube.com/vi/" + cleanId + "/hqdefault.jpg" : "";
    }
};
