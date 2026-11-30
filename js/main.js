document.addEventListener("DOMContentLoaded", () => {
    const aboutSection = document.querySelector("#about");
    const aboutBg = document.querySelector(".about-bg");


    if (aboutSection && aboutBg) {
        let lastScrollY = window.scrollY;
        let isCentered = false;

        const observer = new IntersectionObserver(
            ([entry]) => {
                const currentScrollY = window.scrollY;

                
                if (entry.isIntersecting && currentScrollY > lastScrollY) {
                    aboutBg.classList.add("center");
                    isCentered = true;
                }

                
                if (!entry.isIntersecting && currentScrollY < lastScrollY && isCentered) {
                    aboutBg.classList.remove("center");
                    isCentered = false;
                }

                lastScrollY = currentScrollY;
            },
            {
                threshold: 0.5
            }
        );

        observer.observe(aboutSection);
    }

  
    const portfolioHeading = document.querySelector('.portfolio-heading');
    const portfolioBg = portfolioHeading ? portfolioHeading.querySelector('.about-bg') : null;
    if (portfolioHeading && portfolioBg) {
        let lastScrollY_port = window.scrollY;
        let isCentered_port = false;
        const portObserver = new IntersectionObserver(([entry]) => {
            const currentScrollY = window.scrollY;
            if (entry.isIntersecting && currentScrollY > lastScrollY_port) {
                portfolioBg.classList.add('center');
                isCentered_port = true;
            }
            if (!entry.isIntersecting && currentScrollY < lastScrollY_port && isCentered_port) {
                portfolioBg.classList.remove('center');
                isCentered_port = false;
            }
            lastScrollY_port = currentScrollY;
        }, { threshold: 0.5 });
        portObserver.observe(portfolioHeading);
    }

   
    const servicesSection = document.querySelector('.services');
    const servicesBg = servicesSection ? servicesSection.querySelector('.about-bg') : null;
    if (servicesSection && servicesBg) {
        let lastScrollY_services = window.scrollY;
        let isCentered_services = false;
        const servicesObserver = new IntersectionObserver(([entry]) => {
            const currentScrollY = window.scrollY;
            if (entry.isIntersecting && currentScrollY > lastScrollY_services) {
                servicesBg.classList.add('center');
                isCentered_services = true;
            }
            if (!entry.isIntersecting && currentScrollY < lastScrollY_services && isCentered_services) {
                servicesBg.classList.remove('center');
                isCentered_services = false;
            }
            lastScrollY_services = currentScrollY;
        }, { threshold: 0.5 });
        servicesObserver.observe(servicesSection);
    }


    
    const hero = document.querySelector('.hero');

    let ticking = false;

    function updateCover() {
        if (!hero) return; 
        const heroRect = hero.getBoundingClientRect();
        const scrolled = Math.min(Math.max(-heroRect.top, 0), heroRect.height);
        const progress = heroRect.height ? scrolled / heroRect.height : 0;
        if (aboutSection) aboutSection.style.setProperty('--cover-progress', String(progress));
    }

    if (hero) {
        window.addEventListener('scroll', () => {
            if (!ticking) {
                window.requestAnimationFrame(() => {
                    updateCover();
                    ticking = false;
                });
                ticking = true;
            }
        });

        window.addEventListener('resize', updateCover);


        updateCover();
    }

const contactSection = document.querySelector('.contact');
const contactBg = contactSection ? contactSection.querySelector('.about-bg') : null;

if (contactSection && contactBg) {
    let lastScrollY_contact = window.scrollY;
    let isCentered_contact = false;

    const contactObserver = new IntersectionObserver(
        ([entry]) => {
            const currentScrollY = window.scrollY;

            if (entry.isIntersecting && currentScrollY > lastScrollY_contact) {
                contactBg.classList.add('center');
                isCentered_contact = true;
            }

            if (!entry.isIntersecting && currentScrollY < lastScrollY_contact && isCentered_contact) {
                contactBg.classList.remove('center');
                isCentered_contact = false;
            }

            lastScrollY_contact = currentScrollY;
        },
        { threshold: 0.5 }
    );

    contactObserver.observe(contactSection);
}

const termsSection = document.querySelector('#terms');
const termsBg = termsSection ? termsSection.querySelector('.about-bg') : null;

if (termsSection && termsBg) {
    let lastScrollY_terms = window.scrollY;
    let isCentered_terms = false;

    const termsObserver = new IntersectionObserver(([entry]) => {
        const currentScrollY = window.scrollY;

        if (entry.isIntersecting && currentScrollY > lastScrollY_terms) {
            termsBg.classList.add('center');
            isCentered_terms = true;
        }

        if (!entry.isIntersecting && currentScrollY < lastScrollY_terms && isCentered_terms) {
            termsBg.classList.remove('center');
            isCentered_terms = false;
        }

        lastScrollY_terms = currentScrollY;
    }, { threshold: 0.5 });

    termsObserver.observe(termsSection);
}




});
window.addEventListener('load', () => {
    try {
        const target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
        target?.scrollIntoView({behavior: 'instant'});
    } catch {
        // Ignore malformed fragment escapes.
    }
});

document.addEventListener("DOMContentLoaded", () => {
    const headings = document.querySelectorAll(".about-heading");

    const observer = new IntersectionObserver(
        (entries, obs) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("animate-heading");
                    obs.unobserve(entry.target); 
                }
            });
        },
        { threshold: 0.3 }
    );

    headings.forEach(h => observer.observe(h));
});

const hamburger = document.querySelector('.hamburger');
const mobileMenu = document.querySelector('.mobile-menu');
const mobileViewport = matchMedia('(max-width: 768px)');
function setMenu(open, returnFocus = false) {
    hamburger.classList.toggle('open', open);
    mobileMenu.classList.toggle('active', open);
    hamburger.setAttribute('aria-expanded', String(open));
    hamburger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    if (open) mobileMenu.querySelector('a').focus();
    if (returnFocus) hamburger.focus();
}
hamburger.addEventListener('click', () => setMenu(!mobileMenu.classList.contains('active')));
mobileMenu.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setMenu(false)));
document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && mobileMenu.classList.contains('active')) setMenu(false, true);
});
mobileViewport.addEventListener('change', event => {
    if (!event.matches) setMenu(false);
});

document.addEventListener('contextmenu', e => e.preventDefault());


document.addEventListener('DOMContentLoaded', () => {
    const btt = document.getElementById("backToTop");

    if (btt) {
        
        window.addEventListener('scroll', () => {
            if (window.pageYOffset > 400) {
                btt.classList.add("show");
            } else {
                btt.classList.remove("show");
            }
        });

       
        btt.addEventListener("click", (e) => {
            e.preventDefault(); 
            window.scrollTo({
                top: 0,
                behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth"
            });
        });
    }
});
