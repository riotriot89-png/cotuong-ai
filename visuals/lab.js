(() => {
  const D = Dao,
    box = document.getElementById("lab");
  let clock = Date.now(),
    p;
  const options = (arr) =>
    arr.map((x, i) => `<option value="${i}">${x}</option>`).join("");
  box.innerHTML = `<p>Nhân vật thử riêng trên máy, không lưu vào tài khoản.</p><select aria-label="Cảnh giới">${options(D.realms)}</select><button data-a="reset">Tạo lại</button><select aria-label="Vùng">${options(D.lands)}</select><button data-a="move">Đi</button><button data-a="skip">+60 giây</button><div></div><button data-a="brew" data-id="0">Luyện máu</button><button data-a="brew" data-id="1">Luyện thể lực</button><button data-a="consume" data-id="174">Uống máu</button><button data-a="consume" data-id="175">Uống thể lực</button><hr><select aria-label="Đồ bộ">${options(Array.from({ length: 24 }, (_, i) => D.recipe(i).name))}</select><button data-a="grant">Cấp nguyên liệu thử</button><button data-a="forge">Nâng phẩm</button><button data-a="smith">Chế tạo bộ</button><p></p><output></output><details><summary>30 viền tên cá nhân</summary><div class="labHonors">${D.lands.map((_, i) => honorArt("Đạo hữu", i, (x) => x) + " " + D.goods[176 + i][0]).join("<br>")}</div></details>`;
  const [level, zone, item] = box.querySelectorAll("select");
  const report = box.querySelector("output");
  function show() {
    const loc = D.position(p, clock),
      s = D.vital(p, clock);
    box.querySelector("div").innerHTML = [0, 1, 2, 3]
      .map(
        (k) =>
          `<button data-a="explore" data-id="${loc.zone + k * 30}">${D.foe(loc.zone, k).name}</button>`,
      )
      .join("");
    box.querySelector("p:last-of-type").textContent = [
      D.realms[p.lv],
      D.lands[loc.zone],
      loc.left ? "→ " + D.lands[loc.to] + " " + loc.left + "s" : "",
      s.hp + "% máu",
      s.energy + " ϟ",
      p.g + " ♦",
      p.xp + " tu vi",
      "Dược liệu " + (p.herbs || [0, 0]),
      "Khoáng " + (p.ores || [0, 0, 0, 0]),
      "Phẩm " + (p.relic || []),
      "Lực chiến " + D.info(p).power,
    ].join(" · ");
  }
  box.onclick = (e) => {
    const { a, id } = e.target.dataset;
    if (!a) return;
    try {
      report.textContent = "";
      if (a === "reset")
        p = {
          ...D.fresh("Thử", 0, clock),
          lv: +level.value,
          gear: Array(4).fill(+level.value * 2),
        };
      else if (a === "skip") clock += 60000;
      else if (a === "grant") {
        p.mats = [999, 999, 999];
        p.ores = [100, 100, 100, 100];
      } else {
        const r = D.act(
          p,
          a,
          id != null
            ? +id
            : a === "move"
              ? +zone.value
              : a === "forge"
                ? item.value % 6
                : +item.value,
          clock,
          [p],
        );
        report.textContent = r.msg || r.replay.reward;
        if (r.replay) clock += 8000;
      }
    } catch (err) {
      report.textContent = err.message;
    }
    show();
  };
  box.querySelector("button").click();
})();
