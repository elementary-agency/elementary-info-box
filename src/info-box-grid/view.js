/**
 * Elementary Info Box — Conditional & Hybrid Responsive Swiper Controller.
 */
import Swiper from 'swiper';
import { Navigation, Pagination, Autoplay, Keyboard, A11y } from 'swiper/modules';
import 'swiper/css';

function getActiveBreakpoint(width) {
    if (width >= 1025) {
        return 'Desktop';
    }
    if (width >= 768) {
        return 'Tablet';
    }
    return 'Mobile';
}

function initInfoBoxInstance(rootEl) {
    const rawConfig = rootEl.getAttribute('data-eib-config');
    if (!rawConfig) {
        return;
    }

    let config;
    try {
        config = JSON.parse(rawConfig);
    } catch (err) {
        return;
    }

    const viewportEl = rootEl.querySelector('.eib-viewport');
    const prevBtn = rootEl.querySelector('.eib-arrow--prev');
    const nextBtn = rootEl.querySelector('.eib-arrow--next');
    const paginationEl = rootEl.querySelector('.eib-pagination');

    if (!viewportEl) {
        return;
    }

    let swiperInstance = null;
    let currentMountedBp = null;

    const destroyCarousel = () => {
        if (swiperInstance) {
            swiperInstance.destroy(true, true);
            swiperInstance = null;
        }
        currentMountedBp = null;
        rootEl.classList.remove('eib-swiper-mounted');
    };

    const mountCarouselForBreakpoint = (bp) => {
        const cols = Number(config[`columns${bp}`]) || 1;
        const spg = Number(config[`slidesPerGroup${bp}`]) || 1;
        const gap = Number(config[`gap${bp}`]) ?? 16;
        const totalItems = Number(config.itemCount) || 0;

        const isMobilePeek =
            bp === 'Mobile' && Boolean(config.mobilePeek) && cols === 1;
        const slidesPerView = isMobilePeek ? 1.15 : cols;

        const canLoop =
            Boolean(config.infiniteLoop) &&
            totalItems > Math.ceil(slidesPerView) + spg;

        const swiperOptions = {
            modules: [Navigation, Pagination, Autoplay, Keyboard, A11y],
            slidesPerView,
            slidesPerGroup: spg,
            spaceBetween: gap,
            speed: Number(config.transitionSpeed) || 500,
            loop: canLoop,
            watchOverflow: true,
            grabCursor: true,
            keyboard: {
                enabled: true,
                onlyInViewport: true,
            },
            navigation:
                prevBtn && nextBtn
                    ? {
                        prevEl: prevBtn,
                        nextEl: nextBtn,
                    }
                    : false,
            pagination: paginationEl
                ? {
                    el: paginationEl,
                    clickable: true,
                    bulletClass: 'eib-dot',
                    bulletActiveClass: 'is-active',
                }
                : false,
            autoplay: config.autoplay
                ? {
                    delay: Number(config.autoplayDelay) || 4000,
                    disableOnInteraction: false,
                    pauseOnMouseEnter: Boolean(config.pauseOnHover),
                }
                : false,
        };

        swiperInstance = new Swiper(viewportEl, swiperOptions);
        currentMountedBp = bp;
        rootEl.classList.add('eib-swiper-mounted');
    };

    const evaluateLayout = () => {
        const bp = getActiveBreakpoint(window.innerWidth);
        const targetMode = config[`mode${bp}`] || 'grid';

        if (targetMode !== 'carousel') {
            destroyCarousel();
            return;
        }

        if (swiperInstance && currentMountedBp === bp) {
            swiperInstance.update();
            return;
        }

        destroyCarousel();
        mountCarouselForBreakpoint(bp);
    };

    evaluateLayout();

    const mqDesktop = window.matchMedia('(min-width: 1025px)');
    const mqTablet = window.matchMedia(
        '(min-width: 768px) and (max-width: 1024px)'
    );
    const mqMobile = window.matchMedia('(max-width: 767px)');

    [mqDesktop, mqTablet, mqMobile].forEach((mq) => {
        if (typeof mq.addEventListener === 'function') {
            mq.addEventListener('change', evaluateLayout);
        } else if (typeof mq.addListener === 'function') {
            mq.addListener(evaluateLayout);
        }
    });
}

function bootAllInfoBoxes() {
    const roots = document.querySelectorAll('.eib-root[data-eib-config]');
    roots.forEach(initInfoBoxInstance);
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootAllInfoBoxes);
} else {
    bootAllInfoBoxes();
}