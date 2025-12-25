const openBtn = document.querySelector('.but');
const popup = document.querySelector('.form-back');
const form = document.querySelector('.form');

const fio = document.querySelector('#fio');
const mail = document.querySelector('#mail');
const phone = document.querySelector('#phone');
const org = document.querySelector('#org');
const mes = document.querySelector('#mes');
const chek = document.querySelector('#chek');

const burger = document.getElementById('burger-menu');
const nav = document.getElementById('nav-menu');
const header = document.getElementById('head');


/* =========================
   OPEN / CLOSE POPUP
========================= */

function getScrollbarWidth() {
    return window.innerWidth - document.documentElement.clientWidth;
}

function openPopup(push = true) {
    const scrollbarWidth = getScrollbarWidth();

    document.body.style.setProperty('--scrollbar-width', scrollbarWidth + 'px');
    document.body.classList.add('modal-open');

    popup.classList.add('active');

    if (push) {
        history.pushState({ form: true }, '', '?form=open');
    }
}

function closePopup() {
    popup.classList.remove('active');
    document.body.classList.remove('modal-open');
    document.body.style.removeProperty('--scrollbar-width');
}

if (openBtn) {
    openBtn.addEventListener('click', () => openPopup());
}

window.addEventListener('popstate', () => {
    closePopup();
});

if (window.location.search.includes('form=open')) {
    openPopup(false);
}

/* Закрытие по клику на фон */
popup.addEventListener('click', (e) => {
    if (e.target === popup) {
        history.back();
    }
});


/* =========================
   VALIDATION
========================= */

function validateFio(value) {
    return /^[А-Яа-яЁёA-Za-z\s\-]{5,}$/.test(value.trim());
}

function validateEmail(value) {
    return /^[\w.-]+@[\w.-]+\.\w+$/.test(value.trim());
}

function validatePhone(value) {
    return /^[0-9+\-\s()]{7,}$/.test(value.trim());
}

function showError(message) {
    alert("Ошибка: " + message);
}

function showSuccess(message) {
    alert(message);
}


/* =========================
   LOCAL STORAGE
========================= */

function saveToLocalStorage() {
    const data = {
        fio: fio.value,
        mail: mail.value,
        phone: phone.value,
        org: org.value,
        mes: mes.value,
        chek: chek.checked
    };
    localStorage.setItem('formData', JSON.stringify(data));
}

function loadFromLocalStorage() {
    const saved = localStorage.getItem('formData');
    if (!saved) return;

    try {
        const data = JSON.parse(saved);
        fio.value = data.fio || "";
        mail.value = data.mail || "";
        phone.value = data.phone || "";
        org.value = data.org || "";
        mes.value = data.mes || "";
        chek.checked = data.chek || false;
    } catch (e) {
        console.error("Ошибка чтения localStorage");
    }
}

loadFromLocalStorage();

form.querySelectorAll('input, textarea').forEach(el => {
    el.addEventListener('input', saveToLocalStorage);
});


/* =========================
   FORM SUBMIT
========================= */

form.addEventListener('submit', async (e) => {
    e.preventDefault();

    if (!validateFio(fio.value)) {
        return showError("Введите корректное ФИО (минимум 5 букв)");
    }

    if (!validateEmail(mail.value)) {
        return showError("Неверный формат email");
    }

    if (!validatePhone(phone.value)) {
        return showError("Неверный формат телефона");
    }

    if (!chek.checked) {
        return showError("Необходимо согласие на обработку данных");
    }

    const url = "https://formcarry.com/s/5jdOvDX1W2b";

    try {
        /* Попытка 1 — FormData */
        const fd = new FormData(form);

        let response = await fetch(url, {
            method: "POST",
            body: fd,
            headers: {
                "Accept": "application/json"
            }
        });

        /* Попытка 2 — JSON (если 406) */
        if (response.status === 406) {
            const payload = {
                fio: fio.value,
                mail: mail.value,
                phone: phone.value,
                org: org.value,
                mes: mes.value,
                chek: chek.checked
            };

            response = await fetch(url, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Accept": "application/json"
                },
                body: JSON.stringify(payload)
            });
        }

        if (!response.ok) {
            let txt = '';
            try { txt = await response.text(); } catch {}
            throw new Error("Сервер вернул " + response.status + " — " + txt);
        }

        showSuccess("Сообщение отправлено!");
        form.reset();
        localStorage.removeItem('formData');
        history.back();

    } catch (err) {
        console.error("Ошибка отправки:", err);
        showError("Не удалось отправить данные. Проверь консоль.");
    }
});

burger.addEventListener('click', () => {
    burger.classList.toggle('active');
    nav.classList.toggle('active');
    
    // ПРОВЕРКА: Если меню открыто — добавляем фон хедеру, 
    // если закрыто и мы при этом на самом верху — убираем фон.
    const isOpened = nav.classList.contains('active');
    const isTop = window.scrollY <= 50;

    if (isOpened) {
        header.classList.add('scrolled');
    } else if (!isOpened && isTop) {
        // Убираем фон только если мы вверху страницы
        header.classList.remove('scrolled');
    }

    document.body.style.overflow = isOpened ? 'hidden' : 'visible';
});

$(document).ready(function () {
    $('.reviews-slider').slick({
        slidesToShow: 2,
        slidesToScroll: 1,
        arrows: true,
        dots: true,
        autoplay: true,
        autoplaySpeed: 5000,
        adaptiveHeight: true,
        responsive: [
            {
            breakpoint: 1024,
            settings: {
                slidesToShow: 2, // На планшетах — 2
            }
        },
        {
            breakpoint: 768,
            settings: {
                slidesToShow: 1, // На телефонах — 1
                dots: true
            }
        }
        ]
    });
});

document.addEventListener('DOMContentLoaded', () => {
    // Выбираем вообще все ссылки, у которых href начинается с #
    const anchorLinks = document.querySelectorAll('a[href^="#"]');
    const header = document.querySelector('.head');
    const burger = document.getElementById('burger-menu');
    const nav = document.getElementById('nav-menu');

    anchorLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            const targetId = this.getAttribute('href');
            
            // Если в href только # (пустышка), ничего не делаем
            if (targetId === '#' || targetId === '') return;

            const targetElement = document.querySelector(targetId);

            if (targetElement) {
                e.preventDefault(); // Мгновенно блокируем стандартный прыжок
                e.stopPropagation(); // Останавливаем всплытие события

                // 1. Закрываем бургер (если он есть)
                if (nav && nav.classList.contains('active')) {
                    burger.classList.remove('active');
                    nav.classList.remove('active');
                    document.body.style.overflow = 'visible';
                }

                // 2. Рассчитываем позицию
                // offsetHeight берет реальную высоту шапки в пикселях
                const headerOffset = header ? header.offsetHeight : 0;
                const elementPosition = targetElement.getBoundingClientRect().top;
                const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

                // 3. Плавный скролл
                window.scrollTo({
                    top: offsetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });

    window.addEventListener('scroll', () => {
    const header = document.querySelector('.head');
    
    if (window.scrollY > 50) {
        header.classList.add('scrolled');
    } else {
        header.classList.remove('scrolled');
    }
});
});