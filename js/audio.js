// Wrapper untuk Web Speech API (SpeechSynthesis)
const audioPlayer = {
    synth: window.speechSynthesis,
    utterance: null,
    voice: null,

    init() {
        // Coba cari suara bahasa Indonesia
        const setVoice = () => {
            const voices = this.synth.getVoices();
            // Cari suara dengan bahasa Indonesia (id-ID)
            this.voice = voices.find(v => v.lang === 'id-ID' || v.lang === 'id_ID') || voices[0];
        };

        // Di beberapa browser, voices diload secara asynchronous
        if (speechSynthesis.onvoiceschanged !== undefined) {
            speechSynthesis.onvoiceschanged = setVoice;
        } else {
            setVoice();
        }
    },

    play(text, onEndCallback, onPauseCallback, onResumeCallback) {
        if (!this.synth) return;

        if (this.synth.paused && this.utterance) {
            this.synth.resume();
            if (onResumeCallback) onResumeCallback();
            return;
        }

        // Batalkan yang sedang berjalan sebelum memulai yang baru
        this.synth.cancel();

        this.utterance = new SpeechSynthesisUtterance(text);
        if (this.voice) {
            this.utterance.voice = this.voice;
        }

        this.utterance.lang = 'id-ID';
        this.utterance.rate = 0.9; // Sedikit lebih lambat gar mudah dipahami anak
        this.utterance.pitch = 1.1; // Sedikit lebih tinggi agar terdengar ceria

        if (onEndCallback) {
            this.utterance.onend = onEndCallback;
        }

        this.synth.speak(this.utterance);
    },

    pause(callback) {
        if (!this.synth) return;

        if (this.synth.speaking) {
            this.synth.pause();
            if (callback) callback();
        }
    },

    stop() {
        if (!this.synth) return;
        this.synth.cancel();
    }
};

// Inisialisasi saat file dimuat
audioPlayer.init();
