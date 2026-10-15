const formatRatios = {
  '4:3': '4 / 3',
  '16:9': '16 / 9'
};

const formatValues = {
  '4:3': 4 / 3,
  '16:9': 16 / 9
};

let presentationConfig;
let currentSlideIndex = 0;

const presentation = document.getElementById('presentation');
const previousButton = document.getElementById('previous-button');
const nextButton = document.getElementById('next-button');
const addButton = document.getElementById('add-button');
const deleteButton = document.getElementById('delete-button');
const backgroundInput = document.getElementById('background-input');

function createSlide(slide) {
  const element = document.createElement('section');
  element.className = `slide w3-card slide--${slide.type}`;
  element.style.setProperty('--slide-ratio', formatRatios[slide.format]);
  element.style.setProperty('--slide-background', slide.background);
  element.id = slide.id;

  const header = document.createElement('header');
  header.className = 'slide-header';
  header.hidden = !slide.header.enabled;

  const content = document.createElement('div');
  content.className = 'slide-content';

  const footer = document.createElement('footer');
  footer.className = 'slide-footer';
  footer.hidden = !slide.footer.enabled;

  if (slide.type === 'normal') {
    footer.textContent = slide.number;
  }

  element.append(header, content, footer);
  return element;
}

function getCurrentSlide() {
  return presentationConfig.slides[currentSlideIndex];
}

function updateControls() {
  const currentSlide = getCurrentSlide();
  const isCover = currentSlide.type === 'cover';

  previousButton.disabled = currentSlideIndex === 0;
  nextButton.disabled = currentSlideIndex === presentationConfig.slides.length - 1;
  deleteButton.disabled = isCover;
  backgroundInput.disabled = isCover;
  backgroundInput.value = currentSlide.background;
}

function render() {
  presentation.replaceChildren(createSlide(getCurrentSlide()));
  updateControls();
  requestAnimationFrame(fitCurrentSlide);
}

function fitCurrentSlide() {
  const slide = presentation.querySelector('.slide');
  if (!slide) return;

  const presentationStyles = getComputedStyle(presentation);
  const availableWidth = presentation.clientWidth
    - parseFloat(presentationStyles.paddingLeft)
    - parseFloat(presentationStyles.paddingRight);
  const availableHeight = presentation.clientHeight
    - parseFloat(presentationStyles.paddingTop)
    - parseFloat(presentationStyles.paddingBottom);
  const ratio = formatValues[getCurrentSlide().format];
  const maxWidth = Math.min(availableWidth, availableHeight * ratio, 1152);

  slide.style.width = `${Math.max(0, maxWidth)}px`;
}

function updateSlideNumbers() {
  presentationConfig.slides.forEach((slide, index) => {
    slide.order = index;
    slide.number = index;
  });
}

function addSlide() {
  presentationConfig.slides.push({
    id: `slide-${Date.now()}`,
    type: 'normal',
    order: presentationConfig.slides.length,
    number: presentationConfig.slides.length,
    background: '#f9fafb',
    format: '16:9',
    header: { enabled: true },
    footer: { enabled: true }
  });

  currentSlideIndex = presentationConfig.slides.length - 1;
  updateSlideNumbers();
  render();
}

function deleteSlide() {
  if (getCurrentSlide().type === 'cover') return;

  presentationConfig.slides.splice(currentSlideIndex, 1);
  currentSlideIndex = Math.min(currentSlideIndex, presentationConfig.slides.length - 1);
  updateSlideNumbers();
  render();
}

previousButton.addEventListener('click', () => {
  currentSlideIndex -= 1;
  render();
});

nextButton.addEventListener('click', () => {
  currentSlideIndex += 1;
  render();
});

addButton.addEventListener('click', addSlide);
deleteButton.addEventListener('click', deleteSlide);

backgroundInput.addEventListener('input', () => {
  const currentSlide = getCurrentSlide();
  if (currentSlide.type === 'cover') return;

  currentSlide.background = backgroundInput.value;
  render();
});

new ResizeObserver(fitCurrentSlide).observe(presentation);

fetch('indexl.db')
  .then((response) => {
    if (!response.ok) throw new Error('No se pudo leer indexl.db');
    return response.json();
  })
  .then((config) => {
    presentationConfig = config;
    currentSlideIndex = presentationConfig.slides.findIndex(
      (slide) => slide.id === presentationConfig.initialSlideId
    );
    if (currentSlideIndex === -1) currentSlideIndex = 0;
    render();
  })
  .catch((error) => console.error(error));
