// Quora Clone front-end behaviour (vanilla JS)

document.addEventListener("DOMContentLoaded", () => {
    setupSearch();
    setupCharCounter();
    setupDeleteConfirm();
    setupFormSpinner();
    setupToastFromFlag();
});

// instant search - filters the post cards already on the page
function setupSearch() {
    const searchInput = document.getElementById("search-input");
    if (!searchInput) return; // no search box on this page

    const grid = document.getElementById("posts-grid");
    const noResults = document.getElementById("no-results");
    const cards = Array.from(grid.querySelectorAll(".post-card"));

    searchInput.addEventListener("input", () => {
        const query = searchInput.value.trim().toLowerCase();
        let visibleCount = 0;

        cards.forEach((card) => {
            const title = card.dataset.title || "";
            const content = card.dataset.content || "";
            const matches = title.includes(query) || content.includes(query);

            card.hidden = !matches;
            if (matches) visibleCount++;
        });

        if (noResults) {
            noResults.hidden = visibleCount !== 0;
        }
    });
}

// live character counter for the content textarea
function setupCharCounter() {
    const textarea = document.getElementById("content");
    const counter = document.getElementById("char-count");
    if (!textarea || !counter) return;

    const updateCount = () => {
        counter.textContent = textarea.value.length;
    };

    updateCount(); // show correct count immediately (useful on edit page)
    textarea.addEventListener("input", updateCount);
}

// confirm before deleting a post
function setupDeleteConfirm() {
    const deleteForms = document.querySelectorAll(".delete-form");

    deleteForms.forEach((form) => {
        form.addEventListener("submit", (event) => {
            const confirmed = window.confirm("Are you sure you want to delete this post?");
            if (!confirmed) {
                event.preventDefault();
            }
        });
    });
}

// validate on submit + show a spinner in the submit button
function setupFormSpinner() {
    const form = document.getElementById("post-form");
    if (!form) return;

    form.addEventListener("submit", (event) => {
        // run the same validation as the server so the user gets
        // instant feedback instead of waiting for a round trip
        const title = form.querySelector("#title");
        const content = form.querySelector("#content");
        const clientError = document.getElementById("client-error");

        const isEmpty = (field) => field && !field.value.trim();

        if (isEmpty(title) || isEmpty(content)) {
            event.preventDefault();
            if (clientError) {
                clientError.textContent = "Please fill in both the title and the content before submitting.";
                clientError.hidden = false;
            }
            return;
        }

        if (clientError) clientError.hidden = true;

        const submitBtn = form.querySelector(".btn-submit");
        if (!submitBtn) return;

        const btnText = submitBtn.querySelector(".btn-text");
        const spinner = submitBtn.querySelector(".btn-spinner");

        submitBtn.disabled = true;
        if (spinner) spinner.hidden = false;
        if (btnText) btnText.textContent = "Please wait...";
    });
}

// show a toast after redirect based on ?msg= from the server
function setupToastFromFlag() {
    const flag = document.getElementById("toast-flag");
    if (!flag) return;

    const msg = flag.dataset.msg;
    const messages = {
        created : "Post created successfully!",
        updated : "Post updated successfully!",
        deleted : "Post deleted successfully!"
    };

    if (msg && messages[msg]) {
        showToast(messages[msg], "success");

        // clean the ?msg= param from the URL so refreshing the page
        // doesn't show the toast again
        const url = new URL(window.location.href);
        url.searchParams.delete("msg");
        window.history.replaceState({}, "", url);
    }
}

function showToast(message, type = "success") {
    let container = document.getElementById("toast-container");
    if (!container) {
        container = document.createElement("div");
        container.id = "toast-container";
        document.body.appendChild(container);
    }

    const toast = document.createElement("div");
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    container.appendChild(toast);

    // trigger the CSS transition
    requestAnimationFrame(() => toast.classList.add("show"));

    setTimeout(() => {
        toast.classList.remove("show");
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}
