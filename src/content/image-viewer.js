// 图片查看器、缩放与预加载。
  function ensureImageViewer() {
    let viewer = document.querySelector(`.${IMAGE_VIEWER_CLASS}`);
    if (viewer) {
      return viewer;
    }

    viewer = document.createElement("div");
    viewer.className = IMAGE_VIEWER_CLASS;
    viewer.hidden = true;
    viewer.innerHTML = `
      <button class="better-image-viewer__close" type="button" aria-label="关闭图片预览">×</button>
      <button class="better-image-viewer__prev" type="button" aria-label="上一张">‹</button>
      <img class="better-image-viewer__image" alt="">
      <button class="better-image-viewer__next" type="button" aria-label="下一张">›</button>
      <button class="better-image-viewer__rotate-left" type="button" aria-label="向左旋转图片" title="向左旋转">↶</button>
      <button class="better-image-viewer__rotate-right" type="button" aria-label="向右旋转图片" title="向右旋转">↷</button>
      <div class="better-image-viewer__counter"></div>
    `;
    viewer.addEventListener("click", (event) => {
      if (!(event.target instanceof Element)) {
        return;
      }

      if (event.target === viewer || event.target.closest(".better-image-viewer__close")) {
        closeImageViewer();
        return;
      }

      if (event.target.closest(".better-image-viewer__prev")) {
        showImageViewerAt(activeImageViewerIndex - 1);
        return;
      }

      if (event.target.closest(".better-image-viewer__next")) {
        showImageViewerAt(activeImageViewerIndex + 1);
        return;
      }

      if (event.target.closest(".better-image-viewer__rotate-left")) {
        rotateImageViewer(viewer, -90);
        return;
      }

      if (event.target.closest(".better-image-viewer__rotate-right")) {
        rotateImageViewer(viewer, 90);
      }
    });
    viewer.addEventListener("wheel", (event) => {
      if (viewer.hidden || !event.deltaY) {
        return;
      }

      event.preventDefault();
      const scaleDelta = event.deltaY < 0 ? IMAGE_VIEWER_SCALE_STEP : -IMAGE_VIEWER_SCALE_STEP;
      setImageViewerScale(viewer, imageViewerScale + scaleDelta);
    }, { passive: false });
    const image = viewer.querySelector(".better-image-viewer__image");
    image.addEventListener("dragstart", (event) => event.preventDefault());
    image.addEventListener("pointerdown", (event) => startImageViewerDrag(viewer, event));
    image.addEventListener("pointermove", (event) => moveImageViewerDrag(viewer, event));
    image.addEventListener("pointerup", (event) => endImageViewerDrag(viewer, event.pointerId));
    image.addEventListener("pointercancel", (event) => endImageViewerDrag(viewer, event.pointerId));
    image.addEventListener("lostpointercapture", (event) => endImageViewerDrag(viewer, event.pointerId));
    document.body.appendChild(viewer);
    bindImageViewerKeydown();
    return viewer;
  }

  function getImageViewerOffsetBounds(image) {
    const rotation = ((imageViewerRotation % 360) + 360) % 360;
    const isQuarterTurn = rotation === 90 || rotation === 270;
    const width = isQuarterTurn ? image.clientHeight : image.clientWidth;
    const height = isQuarterTurn ? image.clientWidth : image.clientHeight;
    return {
      x: Math.max(0, (width * imageViewerScale - window.innerWidth) / 2),
      y: Math.max(0, (height * imageViewerScale - window.innerHeight) / 2)
    };
  }

  function renderImageViewerTransform(viewer) {
    const image = viewer.querySelector(".better-image-viewer__image");
    if (!image) {
      return;
    }

    const bounds = getImageViewerOffsetBounds(image);
    imageViewerOffsetX = Math.min(bounds.x, Math.max(-bounds.x, imageViewerOffsetX));
    imageViewerOffsetY = Math.min(bounds.y, Math.max(-bounds.y, imageViewerOffsetY));
    viewer.classList.toggle("better-image-viewer--zoomed", imageViewerScale > 1);
    if (imageViewerScale === 1 && imageViewerRotation === 0 && imageViewerOffsetX === 0 && imageViewerOffsetY === 0) {
      image.style.removeProperty("transform");
      return;
    }
    image.style.transform = `translate3d(${imageViewerOffsetX}px, ${imageViewerOffsetY}px, 0) rotate(${imageViewerRotation}deg) scale(${imageViewerScale})`;
  }

  function setImageViewerScale(viewer, scale) {
    const image = viewer.querySelector(".better-image-viewer__image");
    if (!image) {
      return;
    }

    imageViewerScale = Math.min(IMAGE_VIEWER_MAX_SCALE, Math.max(IMAGE_VIEWER_MIN_SCALE, scale));
    if (imageViewerScale <= 1) {
      imageViewerOffsetX = 0;
      imageViewerOffsetY = 0;
    }
    renderImageViewerTransform(viewer);
  }

  function rotateImageViewer(viewer, degrees) {
    const image = viewer.querySelector(".better-image-viewer__image");
    if (!image) {
      return;
    }

    imageViewerRotation += degrees;
    renderImageViewerTransform(viewer);
  }

  function startImageViewerDrag(viewer, event) {
    if (event.button !== 0 || imageViewerScale <= 1) {
      return;
    }

    event.preventDefault();
    imageViewerDragState = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      offsetX: imageViewerOffsetX,
      offsetY: imageViewerOffsetY
    };
    event.currentTarget.setPointerCapture(event.pointerId);
    viewer.classList.add("better-image-viewer--dragging");
  }

  function moveImageViewerDrag(viewer, event) {
    if (!imageViewerDragState || imageViewerDragState.pointerId !== event.pointerId) {
      return;
    }

    event.preventDefault();
    imageViewerOffsetX = imageViewerDragState.offsetX + event.clientX - imageViewerDragState.startX;
    imageViewerOffsetY = imageViewerDragState.offsetY + event.clientY - imageViewerDragState.startY;
    renderImageViewerTransform(viewer);
  }

  function endImageViewerDrag(viewer, pointerId) {
    if (!imageViewerDragState || imageViewerDragState.pointerId !== pointerId) {
      return;
    }

    const image = viewer.querySelector(".better-image-viewer__image");
    imageViewerDragState = null;
    viewer.classList.remove("better-image-viewer--dragging");
    if (image?.hasPointerCapture(pointerId)) {
      image.releasePointerCapture(pointerId);
    }
  }

  function resetImageViewerScale(viewer) {
    imageViewerDragState = null;
    imageViewerScale = 1;
    imageViewerRotation = 0;
    imageViewerOffsetX = 0;
    imageViewerOffsetY = 0;
    viewer.classList.remove("better-image-viewer--zoomed", "better-image-viewer--dragging");
    viewer.querySelector(".better-image-viewer__image")?.style.removeProperty("transform");
  }

  function bindImageViewerKeydown() {
    if (imageViewerKeydownBound) {
      return;
    }

    imageViewerKeydownBound = true;
    document.addEventListener("keydown", (event) => {
      const viewer = document.querySelector(`.${IMAGE_VIEWER_CLASS}`);
      if (!viewer || viewer.hidden) {
        return;
      }

      if (event.key === "Escape") {
        closeImageViewer();
      } else if (event.key === "ArrowLeft") {
        showImageViewerAt(activeImageViewerIndex - 1);
      } else if (event.key === "ArrowRight") {
        showImageViewerAt(activeImageViewerIndex + 1);
      }
    });
  }

  function getImageViewerPreload(imageUrl) {
    if (imageViewerPreloadCache.has(imageUrl)) {
      return imageViewerPreloadCache.get(imageUrl);
    }

    const preloadImage = new Image();
    preloadImage.decoding = "async";
    preloadImage.addEventListener("error", () => {
      if (imageViewerPreloadCache.get(imageUrl) === preloadImage) {
        imageViewerPreloadCache.delete(imageUrl);
      }
    }, { once: true });
    imageViewerPreloadCache.set(imageUrl, preloadImage);
    preloadImage.src = imageUrl;
    return preloadImage;
  }

  function preloadNearbyImageViewerImages() {
    const imageCount = activeImageViewerImages.length;
    if (imageCount <= 1) {
      return;
    }

    const preloadIndexes = new Set();
    const preloadAheadCount = Math.min(3, imageCount - 1);
    for (let offset = 1; offset <= preloadAheadCount; offset += 1) {
      preloadIndexes.add((activeImageViewerIndex + offset) % imageCount);
    }
    preloadIndexes.add((activeImageViewerIndex - 1 + imageCount) % imageCount);
    preloadIndexes.forEach((preloadIndex) => {
      getImageViewerPreload(activeImageViewerImages[preloadIndex]);
    });
  }

  function pruneImageViewerPreloadCache() {
    const activeImageUrls = new Set(activeImageViewerImages);
    Array.from(imageViewerPreloadCache.keys()).forEach((imageUrl) => {
      if (!activeImageUrls.has(imageUrl)) {
        imageViewerPreloadCache.delete(imageUrl);
      }
    });
  }

  function showImageViewerAt(index) {
    if (!activeImageViewerImages.length) {
      return;
    }

    const viewer = ensureImageViewer();
    const image = viewer.querySelector(".better-image-viewer__image");
    const counter = viewer.querySelector(".better-image-viewer__counter");
    const prev = viewer.querySelector(".better-image-viewer__prev");
    const next = viewer.querySelector(".better-image-viewer__next");
    const wasHidden = viewer.hidden;
    const previousIndex = activeImageViewerIndex;
    const direction = wasHidden ? "open" : (index < previousIndex ? "prev" : "next");
    activeImageViewerIndex = (index + activeImageViewerImages.length) % activeImageViewerImages.length;
    const imageUrl = activeImageViewerImages[activeImageViewerIndex];
    const loadToken = ++imageViewerLoadToken;
    resetImageViewerScale(viewer);
    pruneImageViewerPreloadCache();
    counter.textContent = activeImageViewerImages.length > 1
      ? `${activeImageViewerIndex + 1} / ${activeImageViewerImages.length}`
      : "";
    prev.hidden = activeImageViewerImages.length <= 1;
    next.hidden = activeImageViewerImages.length <= 1;
    lockPageScroll(IMAGE_VIEWER_CLASS);
    viewer.hidden = false;
    viewer.classList.add("better-image-viewer--loading");

    const revealImage = () => {
      if (loadToken !== imageViewerLoadToken || viewer.hidden) {
        return;
      }

      const transitionClass = `better-image-viewer__image--enter-${direction}`;
      image.classList.remove(
        "better-image-viewer__image--enter-open",
        "better-image-viewer__image--enter-prev",
        "better-image-viewer__image--enter-next"
      );
      image.src = imageUrl;
      viewer.classList.remove("better-image-viewer--loading");
      void image.offsetWidth;
      image.classList.add(transitionClass);
      image.addEventListener("animationend", () => image.classList.remove(transitionClass), { once: true });
      window.setTimeout(() => {
        if (loadToken === imageViewerLoadToken) {
          image.classList.remove(transitionClass);
        }
      }, 320);
      preloadNearbyImageViewerImages();
    };

    if (image.src === imageUrl && image.complete) {
      revealImage();
      return;
    }

    const preloadImage = getImageViewerPreload(imageUrl);
    if (preloadImage.complete) {
      revealImage();
      return;
    }
    preloadImage.addEventListener("load", revealImage, { once: true });
    preloadImage.addEventListener("error", revealImage, { once: true });
  }

  function closeImageViewer() {
    const viewer = document.querySelector(`.${IMAGE_VIEWER_CLASS}`);
    if (!viewer) {
      return;
    }

    imageViewerLoadToken += 1;
    viewer.hidden = true;
    viewer.classList.remove("better-image-viewer--loading");
    const image = viewer.querySelector(".better-image-viewer__image");
    if (image) {
      resetImageViewerScale(viewer);
      image.classList.remove(
        "better-image-viewer__image--enter-open",
        "better-image-viewer__image--enter-prev",
        "better-image-viewer__image--enter-next"
      );
      image.removeAttribute("src");
    }
    unlockPageScroll(IMAGE_VIEWER_CLASS);
  }

  function openImageViewerFromUrls(imageUrls, index = 0) {
    activeImageViewerImages = (Array.isArray(imageUrls) ? imageUrls : []).filter(isSafeCommentImageUrl);
    if (!activeImageViewerImages.length) {
      return false;
    }
    showImageViewerAt(Math.max(0, Number(index) || 0));
    return true;
  }

  function openCommentImageViewer(imageLink) {
    const imageGroup = imageLink.closest(".better-comment-preview__images");
    const links = Array.from(imageGroup?.querySelectorAll(".better-comment-preview__image-link") || [imageLink]);
    const index = Math.max(0, links.indexOf(imageLink));
    openImageViewerFromUrls(links.map((link) => link.dataset.previewSrc || link.href), index);
  }

  function openFeedFallbackImageViewer(imageWrap) {
    const imageGroup = imageWrap.closest(".better-feed-fallback-images");
    const visibleWraps = Array.from(imageGroup?.querySelectorAll(".better-feed-fallback-image-wrap") || []);
    if (!imageGroup || !visibleWraps.length) {
      return;
    }

    let imageUrls = [];
    try {
      const signature = JSON.parse(imageGroup.dataset.signature || "[]");
      imageUrls = Array.isArray(signature?.[0]) ? signature[0].filter(isSafeCommentImageUrl) : [];
    } catch {
      imageUrls = [];
    }
    if (!imageUrls.length) {
      imageUrls = visibleWraps
        .map((wrap) => wrap.querySelector(".better-feed-fallback-image")?.src || "")
        .filter(isSafeCommentImageUrl);
    }
    if (!imageUrls.length) {
      return;
    }

    openImageViewerFromUrls(imageUrls, Math.max(0, visibleWraps.indexOf(imageWrap)));
  }

  function openFeedNativeImageViewer(imageWrap, item) {
    const imageGroup = imageWrap?.closest(".bbs-content__imgs-wrapper");
    const visibleWraps = Array.from(imageGroup?.querySelectorAll(":scope > .bbs-content__image") || []);
    if (!imageGroup || !visibleWraps.length) {
      return;
    }

    const linkId = getLinkIdFromItem(item);
    const cachedImageUrls = commentCache.get(linkId)?.linkDetail?.feedImageUrls || [];
    const imageUrls = cachedImageUrls.filter(isSafeCommentImageUrl);
    const viewerImageUrls = imageUrls.length
      ? imageUrls
      : visibleWraps
        .map((wrap) => wrap.querySelector(".hb-cpt__image-elem")?.currentSrc
          || wrap.querySelector(".hb-cpt__image-elem")?.src
          || "")
        .filter(isSafeCommentImageUrl);
    openImageViewerFromUrls(viewerImageUrls, Math.max(0, visibleWraps.indexOf(imageWrap)));
  }
