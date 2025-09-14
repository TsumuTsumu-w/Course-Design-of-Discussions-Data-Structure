document.addEventListener('DOMContentLoaded', () => {
    // 创建渐变取色器
    function createGradientSampler(width = 300, stops = []) {
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = 1;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });

        const gradient = ctx.createLinearGradient(0, 0, width, 0);
        stops.forEach(([pos, color]) => gradient.addColorStop(pos, color));
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, width, 1);

        return function getRandomColor() {
            const x = Math.floor(Math.random() * width);
            const pixel = ctx.getImageData(x, 0, 1, 1).data;
            return `rgb(${pixel[0]}, ${pixel[1]}, ${pixel[2]})`;
        };
    }

    const getColorFromGradient = createGradientSampler(300, [
        [0, '#ffea00'],
        [0.5, '#04f972'],
        [0.85, '#0161fc'],
        [1, '#0101fc']
    ]);
    const getColorFromGradient_dark = createGradientSampler(300, [
        [0, '#cffffa'],
        [0.2, '#56d3e5'],
        [0.4, '#5ed1ff'],
        [0.75, '#579cec'],
        [1, '#0044fd']
    ]);

    // 按钮点击事件委托
    document.addEventListener('click', e => {
        if (e.target.closest('.spark-button')) {
            const sparkButton = e.target.closest('.spark-button');
            const rect = sparkButton.getBoundingClientRect();
            const centerX = 18;
            const centerY = rect.height / 2;
            const particleCount = 35;

            for (let i = 0; i < particleCount; i++) {
                const particle = document.createElement('div');
                particle.classList.add('firework-particle');
                particle.style.backgroundColor = document.body.classList.contains('dark')
                    ? getColorFromGradient_dark()
                    : getColorFromGradient();
                const size = Math.random() * 5 + 4;
                particle.style.width = `${size}px`;
                particle.style.height = `${size}px`;
                particle.style.left = `${centerX - size / 2}px`;
                particle.style.top = `${centerY - size / 2}px`;
                sparkButton.appendChild(particle);
                const angle = Math.random() * 2 * Math.PI;
                const radius = (Math.random() * 0.6 + 0.4) * 65;
                particle.animate(
                    [
                        { transform: `translate(0, 0)`, opacity: 1 },
                        { transform: `translate(${Math.cos(angle) * radius}px, ${Math.sin(angle) * radius}px)`, opacity: 0 }
                    ],
                    { duration: 400 + Math.random() * 400, easing: 'ease-out', fill: 'forwards' }
                ).onfinish = () => particle.remove();
            }
        }
    });
});

function bindTitleEvents() {
    console.log('binding TitleEvents');
    document.title = "数据结构课程设计-Title";

    document.querySelectorAll('.fancy-text').forEach(fancyText => {
        const baseLayer = fancyText.querySelector('.text-base');
        const gradientLayer = fancyText.querySelector('.text-gradient');
        let locked = false;

        fancyText.addEventListener('mousemove', e => {
            if (locked) return;
            const rect = fancyText.getBoundingClientRect();
            const x = ((e.clientX - rect.left) / rect.width) * 100;
            const y = ((e.clientY - rect.top) / rect.height) * 100;
            document.documentElement.style.setProperty('--mouse-x', `${x}%`);
            document.documentElement.style.setProperty('--mouse-y', `${y}%`);
            gradientLayer.style.opacity = 1;
        });

        fancyText.addEventListener('mouseleave', () => {
            if (locked) return;
            gradientLayer.style.opacity = 0;
        });

        fancyText.addEventListener('click', () => {
            locked = !locked;
            gradientLayer.style.opacity = 0;
            setTimeout(() => {
                gradientLayer.style.opacity = '';
                gradientLayer.classList.toggle('locked', locked);
                baseLayer.classList.toggle('locked', locked);
                animating = false;
            }, 300);
        });
    });

    let quikstartMenu = document.querySelector('.main-content .quikstart-menu');
    let quikstartButton1 = quikstartMenu.querySelector('.start-button1');
    let quikstartButton2 = quikstartMenu.querySelector('.start-button2');
    let navBar = document.querySelector('#navbar');
    let listButton1 = navBar.querySelector('#quest-list-button .list-button.button1');
    let listButton2 = navBar.querySelector('#quest-list-button .list-button.button2');
    quikstartButton1.addEventListener('click', () => {
        setTimeout(() => {
            loadMainAreawithPage('question1');
            setTimeout(() => {
                navBar.classList.remove('doc-showing');
                navBar.classList.add('solution-showing');
                document.body.classList.add('sidebar-left-showing');
                listButton1.classList.add('page-showing');
                listButton2.classList.remove('page-showing');
            }, 500)
        }, 250)
    })
    quikstartButton2.addEventListener('click', () => {
        setTimeout(() => {
            loadMainAreawithPage('question2');
            setTimeout(() => {
                navBar.classList.remove('doc-showing');
                navBar.classList.add('solution-showing');
                document.body.classList.add('sidebar-left-showing');
                listButton2.classList.add('page-showing');
                listButton1.classList.remove('page-showing');
            }, 500)
        }, 250)
    })
}