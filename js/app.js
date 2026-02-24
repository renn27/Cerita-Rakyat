// Menggunakan global reference dari file api.js dan audio.js yang diload sebelumnya

document.addEventListener('alpine:init', () => {

    // =====================================
    // Alpine Component: Home Page
    // =====================================
    Alpine.data('homePage', () => ({
        stories: [],
        categories: [],
        activeCategory: 'Semua',
        isLoading: true,

        async init() {
            try {
                this.stories = await apiService.getAllStories();
                this.categories = apiService.getCategories();
            } catch (error) {
                console.error("Gagal memuat daftar cerita", error);
            } finally {
                this.isLoading = false;
            }
        },

        get filteredStories() {
            if (this.activeCategory === 'Semua') {
                return this.stories;
            }
            return this.stories.filter(s => s.asal === this.activeCategory);
        },

        setCategory(cat) {
            this.activeCategory = cat;
        }
    }));

    // =====================================
    // Alpine Component: Story Detail Page
    // =====================================
    Alpine.data('storyDetail', () => ({
        story: null,
        isLoading: true,
        isPlaying: false,
        isPaused: false,
        error: null,

        async init() {
            const urlParams = new URLSearchParams(window.location.search);
            const id = urlParams.get('id');

            if (!id) {
                this.error = "Cerita tidak ditemukan.";
                this.isLoading = false;
                return;
            }

            try {
                this.story = await apiService.getStoryById(id);
            } catch (err) {
                this.error = "Gagal memuat detail cerita: " + err.message;
            } finally {
                this.isLoading = false;
            }
        },

        toggleAudio() {
            if (!this.story) return;

            if (this.isPlaying && !this.isPaused) {
                // Sedang berjalan, maka pause
                audioPlayer.pause(() => {
                    this.isPaused = true;
                });
            } else if (this.isPlaying && this.isPaused) {
                // Sedang pause, maka resume
                audioPlayer.play(this.story.audioTeks,
                    () => { this.resetAudioState(); }, // onEnd
                    null,
                    () => { this.isPaused = false; }   // onResume
                );
            } else {
                // Belum play sama sekali, mulai dari awal
                this.isPlaying = true;
                this.isPaused = false;
                audioPlayer.play(this.story.audioTeks, () => {
                    // Ketika audio selesai, reset state
                    this.resetAudioState();
                });
            }
        },

        stopAudio() {
            audioPlayer.stop();
            this.resetAudioState();
        },

        resetAudioState() {
            this.isPlaying = false;
            this.isPaused = false;
        },

        // Format teks paragraf menjadi array jika ada line breaks
        get formattedText() {
            if (!this.story || !this.story.teks) return [];
            return this.story.teks.split('\n\n');
        }
    }));
});
