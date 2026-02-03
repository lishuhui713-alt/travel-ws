// main.js

// 获取按钮容器和内容容器
const buttonsContainer = document.getElementById("buttons-container");
const contentContainer = document.getElementById("content-container");

// 按钮列表
const places = [
  "浙江宁波","香格里拉","芒市","西昌","泉州","福州","惠州",
  "巴中","俄罗斯","日本","希腊","土耳其","意大利"
];

// 渲染按钮
places.forEach(place => {
  const btn = document.createElement("button");
  btn.textContent = place;
  btn.className = "star-button"; // 保持星星按钮样式
  btn.onclick = () => showPlace(place);
  buttonsContainer.appendChild(btn);
});

// 渲染内容函数
function showPlace(place) {
  contentContainer.innerHTML = ""; // 清空内容

  // 尝试先读取 JSON
  fetch(`/data/places/${place}.json`)
    .then(res => {
      if (!res.ok) throw new Error("JSON 文件不存在");
      return res.json();
    })
    .then(data => {
      displayContent(data); // 显示 JSON 内容
      // 可选 AI 扩充按钮
      addAIBoostButton(place);
    })
    .catch(() => {
      // JSON 不存在 → 调用 AI
      fetch(`/api/generate?name=${place}`)
        .then(res => res.json())
        .then(data => displayContent(data))
        .catch(err => {
          console.error("AI 生成失败:", err);
          contentContainer.textContent = "内容加载失败，请稍后重试";
        });
    });
}

// 渲染内容块（渐显呼吸效果）
function displayContent(data) {
  const title = document.createElement("h2");
  title.textContent = data.name || "未知地点";
  title.className = "fade-in";
  contentContainer.appendChild(title);

  if (data.intro) {
    const intro = document.createElement("p");
    intro.textContent = data.intro;
    intro.className = "fade-in";
    contentContainer.appendChild(intro);
  }

  if (Array.isArray(data.blocks)) {
    data.blocks.forEach(block => {
      const blockTitle = document.createElement("h3");
      blockTitle.textContent = block.title;
      blockTitle.className = "fade-in";
      contentContainer.appendChild(blockTitle);

      const blockContent = document.createElement("p");
      blockContent.textContent = block.content;
      blockContent.className = "fade-in";
      contentContainer.appendChild(blockContent);
    });
  }
}

// 渐显样式（呼吸效果）
const style = document.createElement("style");
style.innerHTML = `
  .fade-in {
    opacity: 0;
    animation: fadeIn 1s forwards, breathing 2s infinite alternate;
  }
  @keyframes fadeIn { from {opacity:0} to {opacity:1} }
  @keyframes breathing { from {opacity:0.6} to {opacity:1} }
`;
document.head.appendChild(style);

// 可选 AI 扩充按钮
function addAIBoostButton(place) {
  const btn = document.createElement("button");
  btn.textContent = "AI 扩充内容";
  btn.className = "star-button boost-button";
  btn.onclick = () => {
    fetch(`/api/generate?name=${place}`)
      .then(res => res.json())
      .then(data => displayContent(data))
      .catch(err => console.error("AI 扩充失败", err));
  };
  contentContainer.appendChild(btn);
}
