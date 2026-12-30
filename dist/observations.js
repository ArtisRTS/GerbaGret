(() => {
  'use strict';

  const base = new URL('assets/', document.currentScript.src);
  const cover = new URL('journal/cover.jpg', base).href;
  const saveKey = 'quiet-herbarium-observations-v1';
  const categories = { berries: 'Ягоды', fungi: 'Грибы', flowers: 'Цветы' };
  const areas = {
    woods: 'Берёзовая опушка', garden: 'Старый сад', pines: 'Хвойный бор',
    grove: 'Тенистая роща', brook: 'У ручья', meadow: 'Цветущий луг'
  };
  const green = '#526238';
  const berry = '#92443e';
  const violet = '#5f5483';
  const amber = '#ab712e';
  const brown = '#795036';
  const pale = '#a08b55';

  const items = [
    {
      id: 'strawberry', area: 'woods', category: 'berries', name: 'Земляника', latin: 'Fragaria vesca',
      detail: 'У земляники по три зубчатых листочка на одном черешке. Светлые точки видны прямо на поверхности ягоды.',
      strokes: [
        [green, 'M147 263 Q151 197 167 149 Q172 128 204 119 M157 207 Q136 172 105 161 M161 172 Q163 105 126 81'],
        [green, 'M159 136 Q123 144 93 129 L86 117 L75 114 L77 104 L68 97 L73 87 L70 75 Q111 69 135 99 Q153 117 159 136 M158 135 Q141 112 110 96'],
        [green, 'M158 139 Q184 113 199 84 L192 81 L196 70 L184 68 L183 57 L171 58 L166 50 Q139 71 151 110 Z M160 133 L169 76'],
        [green, 'M154 144 Q189 124 215 128 L215 135 L226 138 L222 147 L231 155 Q206 179 181 159 Z M157 145 Q189 145 212 151'],
        [berry, 'M205 126 C193 141 204 179 226 194 C241 194 266 158 258 139 C251 122 239 125 229 131 C221 124 213 122 205 126 Z M217 148 L219 152 M239 148 L241 152 M224 164 L226 168 M244 161 L245 166 M231 177 L233 181'],
        [green, 'M204 120 L217 133 L217 141 L229 136 L241 141 L237 132 L247 127 Q232 120 219 129 Z M102 161 Q86 165 86 179']
      ]
    },
    {
      id: 'raspberry', area: 'garden', category: 'berries', name: 'Малина', latin: 'Rubus idaeus',
      detail: 'Если присмотреться к малине, видно, что каждый плод состоит из множества округлых долек.',
      strokes: [
        [green, 'M137 266 Q135 210 174 160 Q206 117 216 72 M156 209 Q134 185 93 169 M177 157 Q150 120 125 107 Q104 91 113 68 M176 159 Q204 147 235 163'],
        [green, 'M154 128 Q126 142 100 130 L103 122 L91 121 L94 112 L85 106 L93 99 L88 91 Q127 93 154 128 M150 127 L105 104'],
        [green, 'M188 143 Q181 108 195 86 L202 89 L206 78 L214 80 L218 69 L225 72 L234 63 Q246 105 188 143 M190 139 L224 85'],
        [green, 'M142 193 Q106 200 80 186 L82 178 L71 171 L77 163 L69 151 Q106 145 132 178 M140 191 Q112 169 84 164'],
        [berry, 'M230 161 Q219 158 218 170 Q206 170 210 183 Q200 188 212 198 Q211 211 225 213 Q228 226 240 219 Q251 223 256 212 Q270 212 268 199 Q279 194 270 183 Q275 175 265 171 Q264 158 253 161 Q245 154 240 163 Z'],
        [berry, 'M215 178 Q223 168 231 177 Q235 163 245 176 Q254 164 264 180 M210 188 Q220 180 228 191 Q235 178 246 190 Q254 178 269 191 M216 201 Q223 192 233 202 Q242 190 251 202 Q257 194 269 201 M226 213 Q229 203 239 211 Q245 203 255 211'],
        [green, 'M233 162 Q226 152 219 150 L232 152 L240 157 L249 151 L257 154 L247 161']
      ]
    },
    {
      id: 'bilberry', area: 'pines', category: 'berries', name: 'Черника', latin: 'Vaccinium myrtillus',
      detail: 'На тёмной ягоде заметен матовый сизый налёт, а на верхушке — небольшое круглое углубление.',
      strokes: [
        [green, 'M119 260 Q146 226 155 186 Q160 165 163 114 Q168 91 191 62 M156 177 Q126 147 89 139 M154 193 Q180 168 216 160 M162 136 Q180 128 210 135'],
        [green, 'M167 109 Q158 69 193 48 Q210 82 167 109 Z M169 106 L192 60 M155 186 Q118 186 89 150 Q121 138 155 186 Z M149 180 L103 157'],
        [green, 'M161 145 Q125 142 102 113 Q140 103 161 145 Z M154 139 L113 116 M174 127 Q194 101 227 102 Q214 134 174 127 Z M179 125 L218 107'],
        [violet, 'M219 155 C218 138 236 129 250 136 C268 143 268 166 256 176 C240 188 219 178 219 155 Z M240 143 Q249 138 256 146 Q259 151 252 155 Q241 159 240 143 Z M230 149 Q223 161 233 170'],
        [violet, 'M193 187 C196 170 215 162 230 175 C244 189 239 208 220 211 C205 215 189 205 193 187 Z M213 178 Q225 172 230 183 Q228 188 219 188 Q211 187 213 178 Z M201 184 Q193 197 206 203'],
        [green, 'M152 205 Q159 189 187 204 Q179 229 141 224 Z M146 219 L177 207']
      ]
    },
    {
      id: 'porcini', area: 'grove', category: 'fungi', name: 'Белый гриб', latin: 'Boletus edulis',
      detail: 'У белого гриба округлая коричневая шляпка и толстая светлая ножка. Снизу шляпка напоминает губку.',
      strokes: [
        [brown, 'M69 142 C80 102 107 71 147 65 C194 54 238 80 255 130 C264 158 216 166 165 167 C120 165 60 164 69 142 Z'],
        [brown, 'M76 142 C111 127 210 125 252 141 M87 126 Q106 92 136 85 M96 127 Q120 99 146 96 M107 122 Q132 103 156 103 M210 100 Q227 109 239 130'],
        [pale, 'M125 164 C128 193 106 222 116 241 C125 259 178 263 196 245 C207 232 189 191 191 166 M138 170 Q145 183 133 209 Q122 230 128 241 M151 174 Q158 187 147 201 M176 173 Q173 188 182 205 Q195 234 185 243'],
        [pale, 'M84 150 Q160 169 246 149 M117 151 L119 154 M127 152 L129 155 M140 153 L143 156 M155 154 L158 158 M170 154 L172 157 M184 154 L186 157 M195 153 L198 156 M209 152 L212 155 M223 150 L225 152'],
        [green, 'M93 259 Q119 249 139 262 Q151 255 167 264 Q184 257 204 259 Q221 248 240 261 M112 253 L101 237 M103 254 L93 248 M214 255 L224 236 M217 257 L235 246']
      ]
    },
    {
      id: 'chanterelle', area: 'pines', category: 'fungi', name: 'Лисичка', latin: 'Cantharellus cibarius',
      detail: 'Край шляпки извилистый. Под ним заметны тупые складки, которые спускаются на ножку и местами раздваиваются.',
      strokes: [
        [amber, 'M64 119 C78 94 89 114 109 96 C130 76 155 99 177 83 C197 69 208 88 225 84 C245 76 260 89 258 107 C255 124 227 127 211 128 C197 149 172 142 151 151 C126 166 114 147 94 147 C75 148 55 140 64 119 Z'],
        [amber, 'M79 121 Q110 112 132 113 Q155 123 171 109 Q188 95 218 103 Q236 107 244 97 M111 130 Q129 123 150 130 Q173 128 186 118'],
        [amber, 'M73 145 C102 170 137 165 151 193 Q164 209 159 244 Q172 261 190 245 C185 204 183 173 214 132 M114 150 Q150 165 166 202 M140 153 Q167 168 172 197 M157 149 Q177 167 176 204 M185 142 Q187 162 177 187 M202 137 Q192 154 184 163 M100 153 L113 167 M131 162 L142 180'],
        [amber, 'M86 205 Q65 198 65 183 Q75 178 87 182 Q101 175 121 180 Q133 187 117 199 Q106 216 111 238 Q112 249 102 251 Q91 248 96 235 Q98 215 86 205 Z M83 197 Q91 203 98 216 M99 201 Q99 207 104 216'],
        [green, 'M74 254 Q104 246 128 262 Q145 254 166 264 Q191 254 219 260 M213 256 L222 240 M215 259 L236 251 M78 253 L71 238']
      ]
    },
    {
      id: 'bolete', area: 'brook', category: 'fungi', name: 'Подосиновик', latin: 'Leccinum',
      detail: 'Рыжая шляпка выделяется среди травы. На светлой ножке видны тёмные чешуйки, похожие на короткие чёрточки.',
      strokes: [
        ['#a75832', 'M75 147 C76 108 104 70 148 66 C194 57 231 89 244 129 Q254 153 241 162 C194 186 107 180 77 157 Z'],
        ['#a75832', 'M81 151 C104 134 212 127 242 150 M92 137 Q110 99 142 85 M103 133 Q119 104 151 93 M119 130 Q139 109 163 103 M205 99 Q225 119 232 138'],
        [pale, 'M83 156 Q165 174 238 154 M126 173 Q138 202 127 235 Q122 257 143 262 Q170 266 183 250 Q183 235 172 203 Q166 182 175 176'],
        [brown, 'M139 180 L143 185 M155 182 L159 187 M143 196 L146 200 M159 198 L162 205 M136 211 L138 217 M151 212 L155 220 M168 218 L170 223 M142 227 L146 235 M158 230 L161 237 M135 240 L139 246 M169 243 L171 249 M146 249 L149 255 M160 248 L163 253'],
        [green, 'M107 257 L96 240 M105 255 L88 247 M207 258 L217 238 M211 258 L229 251 M90 263 Q109 256 132 264 Q145 260 161 266 Q185 260 210 264 Q227 259 237 264']
      ]
    },
    {
      id: 'daisy', area: 'meadow', category: 'flowers', name: 'Нивяник', latin: 'Leucanthemum vulgare',
      detail: 'Белые язычки обрамляют жёлтую серединку. Вблизи видно, что сама серединка состоит из множества маленьких цветков.',
      strokes: [
        [green, 'M125 271 Q151 219 153 165 Q154 144 160 118 M150 218 Q128 193 103 185 M149 225 Q168 193 203 185'],
        [green, 'M149 217 Q118 224 103 204 L97 203 L96 195 L88 193 L87 184 Q119 183 128 195 L127 199 L137 201 Z M145 213 L107 193 M149 223 Q162 193 182 186 L185 189 L195 180 L199 183 L209 177 Q205 206 178 215 Z M153 220 L196 188'],
        [pale, 'M143 92 C104 77 89 54 105 49 C114 46 129 65 147 88 C128 55 128 35 138 39 C149 39 153 61 157 85 C155 48 168 29 177 36 C187 43 178 67 169 87 C189 61 208 49 215 57 C224 67 197 89 179 97 C204 91 232 88 234 100 C235 113 200 114 181 110 C206 122 220 143 212 150 C202 158 183 136 173 121 C178 142 182 162 170 162 C158 164 158 139 158 123 C147 147 134 161 126 154 C119 148 130 132 146 117 C120 127 95 131 91 119 C87 108 116 107 142 105 C116 104 88 94 89 83 C91 73 119 79 143 92 Z'],
        [amber, 'M143 105 C142 91 155 84 168 87 C180 90 184 102 179 114 C173 127 148 124 143 105 Z M149 99 L151 101 M161 93 L163 95 M170 97 L172 99 M156 109 L158 111 M167 105 L169 107 M174 110 L175 112 M162 116 L163 118']
      ]
    },
    {
      id: 'bell', area: 'woods', category: 'flowers', name: 'Колокольчик', latin: 'Campanula',
      detail: 'Лепестки срастаются у основания и образуют колокольчик. По краю венчика остаются свободные кончики.',
      strokes: [
        [green, 'M144 270 Q152 222 130 171 Q111 133 130 88 Q135 71 160 62 M131 167 Q162 137 196 132 M123 140 Q103 119 86 125 M147 225 Q125 190 98 189'],
        [green, 'M141 218 Q103 225 85 184 Q115 185 141 218 Z M135 215 L100 193 M143 204 Q157 165 185 162 Q175 194 143 204 Z M148 198 L176 169'],
        [violet, 'M158 64 C170 48 186 54 193 68 Q199 84 221 89 L208 95 L211 106 L198 103 L190 117 L184 106 L172 113 Q174 93 162 81 Q155 73 158 64 Z M174 59 Q181 80 190 91 L198 103 M163 68 Q177 85 184 106'],
        [violet, 'M194 136 C200 118 219 122 227 135 Q236 150 254 151 L243 160 L248 169 L235 167 L226 177 L220 168 L205 173 Q207 157 198 149 Z M208 126 Q214 145 226 155 L235 167'],
        [violet, 'M85 127 Q78 121 70 128 Q60 141 52 146 L63 146 L61 157 L71 150 L82 152 Q78 145 86 137 Z M76 130 Q72 144 69 150'],
        [green, 'M156 63 L152 71 L162 74 M194 133 L187 135 L194 142 M85 125 L92 127 L85 133']
      ]
    },
    {
      id: 'clover', area: 'meadow', category: 'flowers', name: 'Клевер', latin: 'Trifolium pratense',
      detail: 'Розовая головка собрана из многих узких цветков. На тройчатых листьях часто видно светлое пятно.',
      strokes: [
        [green, 'M143 275 Q170 207 155 139 M150 251 Q134 216 112 206 M153 237 Q182 193 212 181'],
        [green, 'M112 207 C101 214 77 211 74 193 C77 180 98 185 112 207 Z M112 207 C99 193 101 169 114 169 C128 171 132 190 112 207 Z M112 207 C122 192 144 188 147 199 C148 213 132 223 112 207 Z'],
        [green, 'M211 182 C194 189 176 180 179 166 C183 155 198 158 211 182 Z M211 182 C203 158 214 143 225 147 C236 153 232 171 211 182 Z M211 182 C226 169 247 173 247 186 C243 198 225 198 211 182 Z'],
        [pale, 'M88 191 L96 190 L96 200 M109 181 L117 189 L123 183 M128 207 L131 198 L139 200 M188 170 L194 167 L197 176 M214 160 L220 167 L227 160 M230 187 L233 180 L239 184'],
        ['#97506b', 'M121 112 Q111 90 125 83 Q116 68 131 68 Q131 53 144 58 Q145 45 156 54 Q168 45 171 61 Q188 49 188 71 Q201 66 202 83 Q218 85 208 99 Q216 114 202 116 C202 136 179 142 159 141 C142 139 124 130 121 112 Z'],
        ['#97506b', 'M138 120 Q124 102 128 94 Q132 89 140 108 M150 129 Q137 107 142 98 Q147 93 153 112 M161 132 Q150 111 155 102 Q161 98 165 119 M172 132 Q168 110 174 103 Q180 103 179 119 M183 128 Q183 109 190 101 Q197 102 193 113 M136 87 Q129 77 135 75 Q139 74 145 88 M150 91 Q140 74 147 70 Q153 67 157 85 M163 92 Q155 74 162 65 Q168 64 170 84 M177 92 Q176 76 182 73 Q189 76 185 88 M190 93 Q198 81 203 89 L200 98'],
        [green, 'M155 143 L135 132 L154 135 L163 144 L179 134 L188 134 L164 143']
      ]
    }
  ].map(item => Object.freeze({ ...item, art: new URL(`observations/${item.id}.webp`, base).href }));

  const byId = new Map(items.map(item => [item.id, item]));
  const recorded = new Set();
  try {
    const stored = JSON.parse(localStorage.getItem(saveKey));
    if (Array.isArray(stored)) {
      for (const id of stored) if (byId.has(id)) recorded.add(id);
    }
  } catch {
    // Storage can be disabled. Keep the journal usable for this session.
  }
  let active = null;
  const noop = () => {};

  function save(id) {
    recorded.add(id);
    try {
      localStorage.setItem(saveKey, JSON.stringify([...recorded]));
      return true;
    } catch {
      return false;
    }
  }

  function reset() {
    recorded.clear();
    try {
      localStorage.removeItem(saveKey);
    } catch {
      // The in-memory journal is already empty.
    }
  }

  function sketchMarkup(item, animated = false) {
    const paths = item.strokes.flatMap(([color, curve]) => curve.split(/(?=M)/).map(segment =>
      `<path stroke="${color}" d="${segment.trim()}"/>`)).join('');
    const crayon = animated ? `
      <defs><clipPath id="observations-wax-mask">
        <path d="M837 194 Q839 189 847 192 L872 198 L947 234 Q955 239 949 251 Q945 262 937 260 L862 226 Q849 213 837 198 Z"/>
      </clipPath></defs>
      <g class="forest-notes__wax" visibility="hidden">
        <g transform="rotate(-49) scale(.57) translate(-837 -194)" clip-path="url(#observations-wax-mask)">
          <path fill="#a06431" d="M837 194 Q839 189 847 192 L872 198 L947 234 Q955 239 949 251 Q945 262 937 260 L862 226 Q849 213 837 198 Z"/>
          <image href="${cover}" width="1200" height="675"/>
        </g>
      </g>` : '';
    return `<svg class="forest-notes__sketch" viewBox="0 0 320 300" aria-hidden="true">
      <g class="forest-notes__strokes" fill="none" stroke-width="2.65" stroke-linecap="round" stroke-linejoin="round">${paths}</g>${crayon}
    </svg>`;
  }

  function open({ id, onClose = noop, onSeek = noop, onCue = noop } = {}) {
    if (active) return;

    const focused = document.activeElement;
    const dialog = document.createElement('dialog');
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    dialog.className = 'forest-notes';
    dialog.setAttribute('aria-labelledby', 'forest-notes-title');
    dialog.innerHTML = `
      <header class="forest-notes__header">
        <div>
          <p class="forest-notes__eyebrow"></p>
          <h2 id="forest-notes-title" tabindex="-1"></h2>
        </div>
        <button type="button" class="forest-notes__close" aria-label="Закрыть наблюдения">×</button>
      </header>
      <div class="forest-notes__body"></div>`;

    const title = dialog.querySelector('h2');
    const subtitle = dialog.querySelector('.forest-notes__eyebrow');
    const closeButton = dialog.querySelector('.forest-notes__close');
    const body = dialog.querySelector('.forest-notes__body');
    let animation = 0;
    let drawing = false;
    let reduceDrawing = noop;
    let closed = false;

    function cue(key) {
      try {
        onCue(key);
      } catch (error) {
        console.error('Observation cue failed', error);
      }
    }

    function finishClose(seekId) {
      if (closed) return;
      closed = true;
      cancelAnimationFrame(animation);
      motion.removeEventListener('change', changedMotion);
      dialog.remove();
      active = null;
      if (focused instanceof HTMLElement && focused.isConnected) focused.focus({ preventScroll: true });
      try {
        onClose();
      } finally {
        if (seekId) onSeek(seekId);
      }
    }

    function dismiss(seekId) {
      if (closed) return;
      cue('close');
      dialog.close();
      finishClose(seekId);
    }

    function changedMotion(event) {
      if (event.matches && drawing) reduceDrawing();
    }

    function showIndex(focusId) {
      subtitle.textContent = `Зарисовки ${recorded.size} из ${items.length}`;
      title.textContent = 'Наблюдения';
      body.innerHTML = `<div class="forest-notes__contents">${Object.entries(categories).map(([category, label]) => {
        const rows = items.filter(item => item.category === category);
        return `<section class="forest-notes__category" aria-labelledby="notes-${category}">
          <h3 id="notes-${category}">${label}</h3>
          <ul>${rows.map(item => {
            const found = recorded.has(item.id);
            return `<li><button type="button" class="forest-notes__entry" data-id="${item.id}">
              <span class="forest-notes__thumb${found ? '' : ' forest-notes__thumb--missing'}" aria-hidden="true">${sketchMarkup(item)}</span>
              <span><strong>${item.name}</strong><small>${found ? 'Открыть запись' : `${areas[item.area]} · Искать`}</small></span>
              <span class="forest-notes__arrow" aria-hidden="true">${found ? '›' : '↗'}</span>
            </button></li>`;
          }).join('')}</ul>
        </section>`;
      }).join('')}</div>`;
      for (const button of body.querySelectorAll('[data-id]')) {
        button.addEventListener('click', () => {
          const item = byId.get(button.dataset.id);
          if (recorded.has(item.id)) showEntry(item, true);
          else dismiss(item.id);
        });
      }
      dialog.scrollTop = 0;
      const returnButton = focusId && body.querySelector(`[data-id="${focusId}"]`);
      (returnButton || title).focus();
    }

    function showEntry(item, fromIndex = false) {
      const saved = recorded.has(item.id);
      subtitle.textContent = `${categories[item.category]} · ${areas[item.area]}`;
      title.textContent = item.name;
      body.innerHTML = `
        <div class="forest-notes__entry-page">
          <figure class="forest-notes__paper${saved ? ' forest-notes__paper--drawing' : ''}">
            <div class="forest-notes__art"${saved ? ' hidden' : ''}>
              ${sketchMarkup(item)}
              <img alt="" decoding="async">
            </div>
            <div class="forest-notes__drawing"${saved ? '' : ' hidden'}>
              ${sketchMarkup(item, true)}
            </div>
            <figcaption>${saved ? item.name : 'Находка вблизи'}</figcaption>
          </figure>
          <div class="forest-notes__info">
            <p class="forest-notes__latin" lang="la">${item.latin}</p>
            <p class="forest-notes__detail">${item.detail}</p>
            <button type="button" class="forest-notes__compare"${saved ? '' : ' hidden'}>Рассмотреть в цвете</button>
            <p class="forest-notes__status" aria-live="polite" hidden></p>
            <progress class="forest-notes__progress" max="1" value="0" aria-label="Ход зарисовки" hidden></progress>
            <div class="forest-notes__actions">
              <button type="button" class="forest-notes__primary">${saved ? 'К наблюдениям' : 'Зарисовать'}</button>
              <button type="button" class="forest-notes__secondary">${saved ? 'Закрыть' : 'Пропустить'}</button>
            </div>
          </div>
        </div>`;
      const paper = body.querySelector('.forest-notes__paper');
      const art = body.querySelector('.forest-notes__art');
      const image = art.querySelector('img');
      const sketch = body.querySelector('.forest-notes__drawing');
      const caption = body.querySelector('figcaption');
      const compare = body.querySelector('.forest-notes__compare');
      const status = body.querySelector('.forest-notes__status');
      const progressBar = body.querySelector('progress');
      const primary = body.querySelector('.forest-notes__primary');
      const secondary = body.querySelector('.forest-notes__secondary');
      let advance = noop;

      image.addEventListener('load', () => art.classList.add('forest-notes__art--loaded'), { once: true });
      image.addEventListener('error', () => { image.hidden = true; compare.hidden = true; }, { once: true });
      image.src = item.art;
      compare.addEventListener('click', () => {
        const color = art.hidden;
        art.hidden = !color;
        sketch.hidden = color;
        paper.classList.toggle('forest-notes__paper--drawing', !color);
        caption.textContent = color ? 'Находка вблизи' : item.name;
        compare.textContent = color ? 'Показать зарисовку' : 'Рассмотреть в цвете';
      });

      function finishDrawing() {
        if (!drawing || closed) return;
        drawing = false;
        cancelAnimationFrame(animation);
        sketch.querySelectorAll('.forest-notes__strokes path').forEach(path => {
          path.removeAttribute('stroke-dasharray');
          path.removeAttribute('stroke-dashoffset');
        });
        sketch.querySelector('.forest-notes__wax').setAttribute('visibility', 'hidden');
        const persisted = save(item.id);
        compare.hidden = image.hidden;
        caption.textContent = item.name;
        status.textContent = persisted ? 'Зарисовка сохранена' : 'Зарисовка доступна до перезагрузки страницы';
        progressBar.hidden = true;
        primary.textContent = 'К наблюдениям';
        secondary.textContent = 'Продолжить прогулку';
      }

      function startDrawing() {
        drawing = true;
        art.hidden = true;
        sketch.hidden = false;
        paper.classList.add('forest-notes__paper--drawing');
        caption.textContent = 'Мелок за работой';
        status.hidden = false;
        status.textContent = 'Можно помочь мелку и добавить штрих.';
        progressBar.hidden = false;
        primary.textContent = 'Добавить штрих';
        secondary.textContent = 'Пропустить';
        reduceDrawing = finishDrawing;
        cue('crayon');
        if (motion.matches) {
          finishDrawing();
          return;
        }

        let total = 0;
        const strokes = [...sketch.querySelectorAll('.forest-notes__strokes path')].map(path => {
          const length = path.getTotalLength();
          const start = total;
          total += length;
          path.setAttribute('stroke-dasharray', length);
          path.setAttribute('stroke-dashoffset', length);
          return { path, length, start };
        });
        const wax = sketch.querySelector('.forest-notes__wax');
        const duration = 5600;
        let progress = 0;
        let previous = performance.now();
        let started = false;

        function paint() {
          let tip = null;
          const distance = total * progress;
          for (const { path, start, length } of strokes) {
            const drawn = Math.max(0, Math.min(length, distance - start));
            path.setAttribute('stroke-dashoffset', length - drawn);
            if (drawn > 0 && drawn < length) tip = path.getPointAtLength(drawn);
          }
          if (tip) wax.setAttribute('transform', `translate(${tip.x} ${tip.y})`);
          wax.setAttribute('visibility', tip ? 'visible' : 'hidden');
          progressBar.value = progress;
          if (!started && progress >= .18) {
            started = true;
            cue('write');
          }
          if (progress === 1) finishDrawing();
        }

        function tick(now) {
          if (!drawing || closed) return;
          progress = Math.min(1, progress + (now - previous) / duration);
          previous = now;
          paint();
          if (drawing) animation = requestAnimationFrame(tick);
        }

        advance = () => {
          progress = Math.min(1, progress + .18);
          paint();
        };
        animation = requestAnimationFrame(tick);
      }

      primary.addEventListener('click', () => {
        if (drawing) advance();
        else if (recorded.has(item.id)) showIndex(fromIndex ? item.id : null);
        else startDrawing();
      });
      secondary.addEventListener('click', () => dismiss());
      dialog.scrollTop = 0;
      title.focus();
    }

    closeButton.addEventListener('click', () => dismiss());
    dialog.addEventListener('cancel', event => {
      event.preventDefault();
      dismiss();
    });
    dialog.addEventListener('close', () => finishClose());
    motion.addEventListener('change', changedMotion);
    document.body.append(dialog);
    dialog.showModal();
    active = dialog;
    const item = byId.get(id);
    if (item) {
      showEntry(item);
      if (!recorded.has(id)) cue('leaf');
    } else {
      showIndex();
    }
  }

  window.forestNotes = Object.freeze({ items: Object.freeze(items), has: id => recorded.has(id), reset, open });
})();
