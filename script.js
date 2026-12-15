"use strict";

document.addEventListener("DOMContentLoaded", () => {
    const navLinks = [...document.querySelectorAll('.nav-links a[href^="#"]')];
    const sections = [...document.querySelectorAll("header, main section[id]")];
    const productCards = [...document.querySelectorAll(".product-card")];
    const contactForm = document.querySelector(".contact-form");
    const productSelect = document.querySelector("#product");
    const footerText = document.querySelector("footer p");

    if (footerText) {
        const year = new Date().getFullYear();
        footerText.innerHTML = `&copy; ${year} NovaTech | All Rights Reserved`;
    }

    // Update the navigation highlight as the visitor moves through the page.
    if ("IntersectionObserver" in window) {
        const sectionObserver = new IntersectionObserver((entries) => {
            const visibleSection = entries
                .filter((entry) => entry.isIntersecting)
                .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

            if (!visibleSection) return;

            const sectionId = visibleSection.target.id;
            navLinks.forEach((link) => {
                const isCurrent = sectionId && link.getAttribute("href") === `#${sectionId}`;
                link.classList.toggle("is-active", Boolean(isCurrent));
                if (isCurrent) {
                    link.setAttribute("aria-current", "page");
                } else {
                    link.removeAttribute("aria-current");
                }
            });
        }, {
            rootMargin: "-20% 0px -65%",
            threshold: [0.1, 0.35, 0.6]
        });

        sections.forEach((section) => sectionObserver.observe(section));
    }

    // Let visitors choose a product directly from the collection.
    productCards.forEach((card) => {
        const title = card.querySelector("h3");
        if (!title) return;

        card.tabIndex = 0;
        card.setAttribute("role", "link");
        card.setAttribute("aria-label", `Ask about ${title.textContent}`);

        const chooseProduct = () => {
            if (!productSelect) return;

            const productName = title.textContent.trim();
            const matchingOption = [...productSelect.options].find((option) => {
                const optionName = option.text.toLowerCase();
                const normalizedProductName = productName.toLowerCase();
                return normalizedProductName.includes(optionName)
                    || optionName.includes(normalizedProductName);
            });

            if (matchingOption) {
                productSelect.value = matchingOption.value;
            }

            document.querySelector("#contact")?.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });

            window.setTimeout(() => {
                document.querySelector("#name")?.focus({ preventScroll: true });
            }, 500);
        };

        card.addEventListener("click", chooseProduct);
        card.addEventListener("keydown", (event) => {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                chooseProduct();
            }
        });
    });

    // Reveal content progressively without hiding it if JavaScript or an observer fails.
    const revealTargets = [
        ...document.querySelectorAll(".section-heading"),
        ...document.querySelectorAll(".feature-card"),
        ...document.querySelectorAll(".product-card"),
        ...document.querySelectorAll(".contact-copy"),
        ...document.querySelectorAll(".contact-form")
    ];

    revealTargets.forEach((target) => target.classList.add("reveal"));

    if ("IntersectionObserver" in window) {
        const revealObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("is-visible");
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12 });

        revealTargets.forEach((target) => revealObserver.observe(target));
    } else {
        revealTargets.forEach((target) => target.classList.add("is-visible"));
    }

    if (contactForm) {
        let status = contactForm.querySelector(".form-status");
        if (!status) {
            status = document.createElement("p");
            status.className = "form-status";
            status.setAttribute("role", "status");
            status.setAttribute("aria-live", "polite");
            contactForm.append(status);
        }

        contactForm.addEventListener("submit", async (event) => {
            event.preventDefault();

            if (!contactForm.checkValidity()) {
                contactForm.reportValidity();
                return;
            }

            const submitButton = contactForm.querySelector('button[type="submit"]');
            const name = document.querySelector("#name").value.trim();

            if (submitButton) {
                submitButton.disabled = true;
            }

            status.classList.remove("is-success");
            status.textContent = "Sending your message...";

            try {
                const response = await fetch("/api/contact", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        name,
                        email: document.querySelector("#email").value.trim(),
                        product: productSelect.value,
                        message: document.querySelector("#message").value.trim()
                    })
                });
                const result = await response.json();

                if (!response.ok) {
                    throw new Error(result.error || "We couldn't send your message. Please try again.");
                }

                status.textContent = `Thank you${name ? `, ${name}` : ""}. Your message has been received. Our team will be in touch soon.`;
                status.classList.add("is-success");
                contactForm.reset();
            } catch (error) {
                status.textContent = error.message || "We couldn't send your message. Please try again.";
            } finally {
                if (submitButton) {
                    submitButton.disabled = false;
                }
            }
        });
    }
});
