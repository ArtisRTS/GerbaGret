(() => {
  'use strict';

  const base = new URL('assets/', document.currentScript.src);
  const cover = new URL('journal/cover.jpg', base).href;
  const saveKey = 'quiet-herbarium-observations-v1';
  const categories = { berries: 'Ягоды', fungi: 'Грибы', flowers: 'Цветы' };
  const regions = { summer: 'Летняя тропа', siberia: 'Сибирь' };
  const areas = {
    woods: 'Берёзовая опушка', garden: 'Старый сад', pines: 'Хвойный бор',
    grove: 'Тенистая роща', brook: 'У ручья', meadow: 'Цветущий луг',
    taiga: 'Кедровая тайга', marsh: 'Моховое болото', ridge: 'Каменная россыпь',
    altai: 'Алтайский луг', katun: 'Берег Катуни', baikal: 'Байкальская бухта'
  };
  const green = '#526238';
  const berry = '#92443e';
  const violet = '#5f5483';
  const amber = '#ab712e';
  const brown = '#795036';
  const pale = '#a08b55';
  const rose = '#97506b';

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
    },
    {
      id: 'lingonberry', region: 'siberia', area: 'taiga', category: 'berries', name: 'Брусника', latin: 'Vaccinium vitis-idaea',
      detail: 'На концах веточек висят кисти красных ягод. Небольшие кожистые листья остаются зелёными и зимой.',
      strokes: [
        [green, 'M111 265 Q133 234 149 188 Q167 139 166 82 M154 175 Q135 149 103 138 M142 202 Q183 174 211 178 M163 134 Q187 114 210 115 M166 83 Q175 67 201 66'],
        [green, 'M149 189 C115 199 91 186 84 167 C107 147 135 159 149 189 Z M143 184 Q118 176 94 171 M140 156 C114 160 92 144 91 130 C108 115 133 132 140 156 Z M134 151 L99 133'],
        [green, 'M148 194 C158 168 190 154 210 169 C199 194 173 204 148 194 Z M156 190 L201 174 M159 159 C177 131 197 130 215 140 C207 162 182 169 159 159 Z M166 155 L207 143'],
        [green, 'M165 111 C142 106 130 87 135 72 C156 67 170 88 165 111 Z M163 104 L141 79 M166 101 C171 78 186 70 199 74 C200 91 183 103 166 101 Z M172 98 L193 79 M201 66 Q217 68 218 85 M213 71 Q231 70 240 84 M207 69 Q214 82 207 97'],
        [berry, 'M220 84 C231 86 234 99 225 108 C216 116 205 106 207 96 C208 91 214 85 220 84 Z M241 82 C253 82 258 94 254 102 C249 112 234 111 231 100 C229 93 234 85 241 82 Z M206 97 C214 100 216 111 209 117 C200 124 188 119 189 109 C189 101 197 95 206 97 Z'],
        [berry, 'M217 105 L220 108 L223 106 M242 105 L246 107 L249 104 M197 116 L201 119 L205 116 M213 96 Q215 91 219 90 M237 94 Q238 89 242 88 M194 106 Q195 103 198 102']
      ]
    },
    {
      id: 'cloudberry', region: 'siberia', area: 'marsh', category: 'berries', name: 'Морошка', latin: 'Rubus chamaemorus',
      detail: 'Янтарный плод складывается из округлых долек. У широкого листа заметны неглубокие лопасти и зубчатый край.',
      strokes: [
        [green, 'M140 267 Q143 224 155 183 Q170 142 170 107 M154 193 Q129 166 104 154 M149 212 Q169 209 197 194'],
        [green, 'M105 156 Q92 168 78 160 L75 154 L65 153 L68 145 L58 140 L63 132 L53 126 L60 119 L56 109 L68 106 L63 98 L75 97 L75 86 L88 90 L92 81 L103 86 L109 78 L119 85 L128 81 L135 90 L145 89 L149 99 L159 100 L157 110 L167 114 L161 124 L166 131 L156 137 L155 146 L145 147 L142 155 Q126 169 105 156 Z'],
        [green, 'M105 156 Q101 125 109 88 M106 149 Q91 123 69 110 M106 151 Q120 120 147 105 M103 146 L71 140 M107 150 L141 139 M106 132 L93 108 M112 135 L131 117'],
        [green, 'M197 194 Q180 177 188 163 L197 166 L200 156 L210 163 L216 160 L222 168 L232 165 L232 174 L243 177 L239 185 L245 193 L235 200 L235 207 L224 209 L218 217 Q199 214 197 194 Z M197 194 L220 171 M198 195 L234 192 M199 196 L217 208 M170 112 L155 102 L166 104 L174 110 L187 101 L183 109 Z'],
        [amber, 'M151 99 C141 97 138 88 143 80 C138 73 144 62 152 61 C152 50 166 47 172 54 C180 46 193 52 192 60 C203 61 205 72 200 78 C206 85 201 98 192 99 C187 108 175 109 169 102 C162 108 154 106 151 99 Z M152 61 Q163 59 164 71 Q156 66 150 75 Q142 77 143 80 M172 54 Q173 63 164 71 Q176 64 181 76 Q192 75 192 60 M181 76 Q188 79 191 87 Q198 83 200 78 M150 75 Q157 83 151 99 M157 84 Q166 75 176 84 Q183 94 169 102 M176 84 Q182 82 191 87 Q195 92 192 99']
      ]
    },
    {
      id: 'cranberry', region: 'siberia', area: 'marsh', category: 'berries', name: 'Клюква', latin: 'Vaccinium oxycoccos',
      detail: 'Тонкие побеги стелются по мху. На веточках сидят мелкие заострённые листья, а ягоды держатся на длинных плодоножках.',
      strokes: [
        [green, 'M56 233 Q111 205 158 212 Q213 221 263 176 M106 217 Q104 168 134 127 M156 212 Q171 189 168 155 M212 206 Q226 186 217 152 M77 225 Q76 198 93 185 M247 188 Q242 166 250 151'],
        [green, 'M101 218 Q79 205 87 186 Q102 195 101 218 Z M109 214 Q114 188 133 182 Q136 206 109 214 Z M126 211 Q127 189 143 178 Q146 200 126 211 Z M151 212 Q158 222 177 222 Q163 241 151 212 Z M187 212 Q183 191 201 178 Q209 201 187 212 Z M204 208 Q227 205 239 218 Q222 231 204 208 Z M243 191 Q261 190 273 199 Q262 213 243 191 Z'],
        [green, 'M88 235 L83 243 M77 240 L68 243 M106 231 L102 242 M142 236 L131 242 M183 242 L176 249 M213 236 L223 243 M250 218 L257 223 M260 209 L269 213'],
        [berry, 'M134 128 C122 124 117 110 125 99 C134 87 151 91 155 104 C162 118 149 135 134 128 Z M165 154 C153 153 147 141 152 130 C158 119 174 117 182 128 C192 143 181 160 165 154 Z M215 153 C203 151 200 140 205 129 C213 114 234 118 239 132 C244 147 231 158 215 153 Z M249 151 C238 149 236 141 240 134 C247 123 262 129 263 140 C264 148 257 153 249 151 Z'],
        [berry, 'M135 97 L140 100 L145 97 M158 133 Q162 127 167 127 M172 124 L176 126 L179 124 M213 132 Q216 127 221 127 M224 123 L228 126 L232 124 M246 137 Q249 132 254 133']
      ]
    },
    {
      id: 'bergenia', region: 'siberia', area: 'ridge', category: 'flowers', name: 'Бадан', latin: 'Bergenia crassifolia',
      detail: 'Толстые округлые листья собраны у земли. Над ними поднимается мясистый стебель с розовыми цветками.',
      strokes: [
        [green, 'M160 252 Q147 209 154 158 Q157 129 154 112 M166 250 Q159 202 161 163 Q162 134 158 111 M153 240 Q126 214 101 201 M163 239 Q188 213 211 205'],
        [green, 'M117 213 C96 228 66 221 57 202 C43 175 67 154 92 165 C108 174 122 197 117 213 Z M112 210 Q92 195 68 182 M96 199 L82 201 M104 204 L99 185 M145 230 C118 237 89 247 80 228 C74 208 96 200 114 207 Q131 216 145 230 Z M132 228 Q109 224 91 225'],
        [green, 'M178 225 C186 194 213 174 238 182 C267 192 250 220 229 225 Q201 233 178 225 Z M185 222 Q203 210 234 194 M201 213 L211 220 M217 204 L220 192 M165 245 C183 221 210 219 225 233 C242 252 213 263 193 256 Z M179 245 Q198 244 219 240'],
        [brown, 'M154 120 Q143 101 120 96 M154 109 Q150 92 144 82 M156 115 Q165 89 184 82 M160 119 Q181 112 204 110 M157 102 Q162 78 168 68'],
        [rose, 'M121 94 C112 95 104 100 100 94 Q98 89 103 85 Q98 76 106 74 Q112 69 116 79 Q123 77 125 83 Q128 88 121 94 Z M144 83 Q136 88 130 82 Q128 77 134 73 Q130 63 137 61 Q144 60 146 69 Q154 64 157 71 Q160 77 144 83 Z M169 70 Q162 71 158 64 Q155 58 162 56 Q159 45 167 45 Q174 45 176 55 Q184 52 186 59 Q186 67 169 70 Z'],
        [rose, 'M184 83 Q178 77 182 72 Q185 69 190 72 Q192 62 198 66 Q204 69 200 76 Q209 79 205 85 Q200 91 184 83 Z M205 110 Q198 103 203 97 Q206 93 212 97 Q217 88 222 93 Q228 97 223 103 Q232 106 228 112 Q224 118 205 110 Z']
      ]
    },
    {
      id: 'edelweiss', region: 'siberia', area: 'ridge', category: 'flowers', name: 'Эдельвейс', latin: 'Leontopodium ochroleucum',
      detail: 'Светлые войлочные листья образуют звезду вокруг нескольких мелких корзинок.',
      strokes: [
        [green, 'M132 261 Q146 222 150 181 Q152 146 166 111 M144 235 Q124 224 100 222 Q109 236 144 235 Z M145 225 Q167 202 192 201 Q180 219 145 225 Z M148 206 Q127 193 108 193 Q117 207 148 206 Z M151 194 Q167 169 189 166 Q183 184 151 194 Z M154 174 Q138 159 125 158 Q130 176 154 174 Z M160 153 Q171 136 185 132 Q182 151 160 153 Z'],
        [pale, 'M154 88 Q133 73 126 45 Q152 53 162 83 Q161 55 175 33 Q186 56 170 84 Q190 64 215 59 Q213 82 179 92 Q203 85 232 94 Q215 110 182 103 Q211 110 223 126 Q201 129 177 111 Q184 131 174 153 Q161 134 166 112 Q149 139 128 141 Q130 125 156 107 Q130 125 102 116 Q114 105 149 100 Q122 99 101 80 Q128 76 154 88 Z'],
        [pale, 'M148 86 L132 57 M171 81 Q179 58 175 45 M182 89 L205 67 M187 99 L220 96 M186 110 L210 121 M171 115 L173 139 M151 115 L136 131 M143 104 L112 114 M142 94 L112 83 M143 78 L146 74 M177 62 L184 58 M195 77 L196 70 M201 99 L205 103 M197 118 L196 122 M168 129 L164 133 M143 122 L143 127 M125 108 L121 104 M132 91 L132 87'],
        [amber, 'M150 96 Q145 90 151 86 Q157 83 160 89 Q161 96 155 99 Q151 100 150 96 Z M160 87 Q158 81 164 80 Q173 79 174 87 Q171 93 165 92 Z M174 92 Q181 89 184 95 Q184 103 176 102 Q171 100 174 92 Z M160 103 Q156 97 162 94 Q169 92 172 99 Q171 106 164 108 Z M153 106 Q150 101 156 101 Q161 104 158 108 Q156 110 153 106 Z M154 91 L155 93 M165 85 L168 85 M177 97 L180 96 M164 100 L167 101']
      ]
    },
    {
      id: 'globeflower', region: 'siberia', area: 'altai', category: 'flowers', name: 'Купальница азиатская', latin: 'Trollius asiaticus',
      detail: 'Оранжевые чашелистики окружают середину цветка. Каждый широкий лист разделён на несколько зубчатых долей.',
      strokes: [
        [green, 'M137 263 Q153 229 157 193 Q162 155 166 130 M154 215 Q131 192 106 180 M155 222 Q187 203 212 193'],
        [green, 'M106 181 Q76 184 55 164 L69 163 L65 156 L75 156 L75 149 Q90 151 101 171 Q86 144 88 123 L98 131 L102 122 L107 136 L116 130 Q119 153 109 171 Q123 150 138 146 L137 156 L148 156 L142 163 L153 166 Q133 184 106 181 Z M104 178 L72 159 M107 176 L103 138 M110 177 L141 159'],
        [green, 'M212 194 Q196 175 199 155 L206 160 L208 150 L216 160 L222 154 Q229 170 217 189 Q230 169 243 167 L242 176 L251 175 L247 182 L256 185 Q237 201 212 194 Z M212 191 L212 162 M218 192 L244 179'],
        ['#aa5b26', 'M162 135 C130 129 104 111 98 81 C96 69 107 64 118 75 C119 55 131 50 145 68 C147 47 163 43 174 63 C185 43 201 49 205 70 C219 58 230 67 226 84 C249 76 249 100 230 114 Q204 135 162 135 Z M111 81 Q118 108 153 125 M130 67 Q143 83 151 109 M160 61 Q172 78 169 103 M190 62 Q190 82 179 105 M214 76 Q211 94 195 110 M233 92 Q223 111 205 118'],
        [amber, 'M155 119 Q133 109 137 89 Q143 82 151 98 Q150 77 158 77 Q164 81 164 100 Q165 78 173 76 Q180 82 175 103 Q184 85 192 89 Q198 93 182 111 Q202 98 205 106 Q203 115 181 123 M152 119 Q163 111 178 116 M158 112 L158 106 M168 110 L169 105 M178 112 L182 108 M166 123 L170 122']
      ]
    },
    {
      id: 'martagon', region: 'siberia', area: 'altai', category: 'flowers', name: 'Саранка', latin: 'Lilium martagon',
      detail: 'Цветки поникают, а их розовые лепестки загнуты вверх. Вблизи на них видны тёмные крапинки.',
      strokes: [
        [green, 'M133 265 Q147 210 145 167 Q144 119 157 78 Q167 56 197 52 Q210 52 211 72 M149 124 Q127 94 101 94 Q87 95 82 111 M145 150 Q172 125 200 137 Q213 142 212 157'],
        [green, 'M144 203 Q105 209 68 189 Q109 183 144 203 Z M144 204 Q121 228 83 230 Q105 205 144 204 Z M144 203 Q183 177 226 182 Q201 206 144 203 Z M147 204 Q185 206 213 227 Q173 233 147 204 Z M134 204 L79 191 M155 201 L218 185 M151 206 L200 223'],
        [rose, 'M211 72 Q201 79 187 71 C176 63 167 65 175 79 Q183 95 203 94 Q184 104 166 87 Q157 78 157 85 C161 107 191 118 208 98 C226 111 252 100 262 81 Q268 68 260 70 Q248 89 220 94 C243 86 247 68 238 61 Q231 57 233 68 Q228 77 211 72 Z M209 75 Q205 85 210 96 M198 89 Q178 80 174 72 M221 89 Q233 86 237 76'],
        [rose, 'M82 111 Q70 117 59 105 Q47 98 51 109 Q55 124 75 125 Q58 133 47 119 Q42 114 42 119 Q46 137 63 142 Q77 142 83 132 Q98 142 115 125 Q125 113 119 108 Q114 123 92 127 Q111 115 105 103 Q101 98 100 108 Q95 117 82 111 Z M212 157 Q200 162 193 154 Q186 148 187 157 Q188 171 206 173 Q194 177 182 167 Q177 163 178 170 Q186 186 211 176 Q226 184 240 167 Q246 158 241 152 Q236 166 218 170 Q234 161 229 151 Q224 145 222 153 Q219 159 212 157 Z'],
        [brown, 'M207 97 Q201 113 190 121 M211 99 Q209 117 209 124 M215 98 Q220 113 226 118 M186 121 L190 122 M207 126 L211 126 M225 119 L229 120 M82 132 Q76 147 72 152 M87 132 L93 151 M210 176 L204 190 M215 176 L221 190'],
        [berry, 'M187 84 L190 86 M196 88 L198 89 M182 96 L185 97 M199 102 L201 101 M225 101 L228 100 M234 96 L237 94 M244 86 L246 83 M74 127 L76 129 M65 134 L67 135 M99 132 L101 131 M203 172 L205 172 M222 174 L225 173']
      ]
    },
    {
      id: 'fireweed', region: 'siberia', area: 'katun', category: 'flowers', name: 'Иван-чай', latin: 'Chamaenerion angustifolium',
      detail: 'Узкие листья тянутся вдоль стебля, а розовые цветки образуют длинную кисть. Первыми раскрываются нижние цветки.',
      strokes: [
        [green, 'M147 265 Q156 206 155 151 Q153 96 173 43 M154 171 L125 150 M156 156 L184 142 M154 142 L130 125 M156 125 L183 110 M159 112 L139 92 M161 100 L177 87 M162 89 L150 70 M167 72 L178 66'],
        [green, 'M153 245 Q132 215 86 208 Q103 218 117 234 Q130 248 153 245 Z M153 235 Q181 219 225 221 Q200 229 181 240 Q168 247 153 235 Z M154 218 Q133 184 96 178 Q116 192 130 207 Q140 217 154 218 Z M155 209 Q180 186 220 184 Q201 199 177 209 Q166 215 155 209 Z M155 193 Q139 186 114 164 Q138 163 155 193 Z M156 186 Q175 164 200 160 Q186 179 156 186 Z'],
        [rose, 'M174 45 Q166 57 171 62 Q180 62 182 47 Q179 39 174 45 Z M179 66 Q178 57 185 53 Q193 50 194 56 Q194 62 179 66 Z M150 70 Q139 70 139 62 Q146 57 152 65 Z M177 87 C164 80 172 73 180 80 C179 69 188 69 188 78 C198 71 203 81 193 86 Q198 94 190 95 Q185 96 184 88 Z M139 92 C135 98 129 98 128 90 C117 93 113 85 123 82 C118 73 126 69 131 78 Q140 69 144 76 Q146 82 135 86 Z'],
        [rose, 'M131 125 C127 134 114 136 115 125 C102 128 98 117 109 114 C101 104 114 98 121 108 C129 99 139 105 132 114 Q141 118 131 125 Z M184 110 C177 109 174 97 184 98 C186 86 198 89 198 100 C210 94 217 104 206 111 C212 122 201 125 195 116 Q189 124 184 110 Z M125 150 C117 158 107 153 111 144 C98 143 100 132 113 134 C112 122 123 122 127 133 C137 125 146 136 133 143 Z M184 142 C174 140 173 130 183 129 C182 117 194 116 197 126 C208 119 216 129 206 136 C214 146 205 154 195 145 Q190 152 184 142 Z'],
        [pale, 'M109 139 L120 140 M121 119 L127 118 M129 85 L133 86 M194 108 L200 107 M189 137 L196 135 M187 85 L191 84']
      ]
    },
    {
      id: 'thyme', region: 'siberia', area: 'baikal', category: 'flowers', name: 'Чабрец', latin: 'Thymus baicalensis',
      detail: 'Мелкие листья расположены попарно на побегах. На верхушках тесно сидят лиловые цветки.',
      strokes: [
        [green, 'M66 252 Q122 241 174 244 Q223 241 262 227 M108 245 Q114 204 109 155 Q107 135 107 121 M142 243 Q152 202 151 170 Q150 148 160 124 Q164 112 165 94 M191 243 Q198 210 213 185 Q225 166 228 140'],
        [green, 'M111 203 Q92 199 81 184 Q102 183 111 203 Z M112 202 Q123 186 138 183 Q136 198 112 202 Z M110 176 Q95 173 84 158 Q102 157 110 176 Z M110 176 Q115 160 132 154 Q133 168 110 176 Z M151 202 Q135 194 128 180 Q145 184 151 202 Z M152 201 Q164 186 179 185 Q175 199 152 201 Z M152 173 Q137 167 131 154 Q149 155 152 173 Z M152 173 Q164 157 180 155 Q174 171 152 173 Z M157 146 Q144 141 143 129 Q156 130 157 146 Z M158 145 Q165 131 180 131 Q174 143 158 145 Z'],
        [green, 'M200 222 Q183 213 179 199 Q198 203 200 222 Z M200 221 Q215 211 229 213 Q220 224 200 221 Z M212 193 Q200 182 200 170 Q216 175 212 193 Z M213 192 Q224 179 242 180 Q232 191 213 192 Z M224 169 Q213 162 211 154 Q223 153 224 169 Z M225 167 Q238 153 249 155 Q243 167 225 167 Z'],
        [violet, 'M106 121 Q93 123 89 115 Q85 108 94 106 Q87 102 91 96 Q95 91 102 97 Q101 86 108 86 Q115 86 115 96 Q123 90 127 96 Q132 103 122 107 Q130 112 125 117 Q119 121 106 121 Z M93 108 Q101 109 105 116 M107 93 L110 104 Q118 101 123 102 M105 110 Q114 107 120 113'],
        [rose, 'M164 96 Q152 98 148 91 Q142 86 150 81 Q141 76 146 70 Q152 66 157 71 Q153 60 162 59 Q169 59 170 69 Q177 62 183 68 Q188 73 179 79 Q190 83 184 90 Q177 98 164 96 Z M150 82 Q156 82 160 90 M157 72 Q160 79 164 82 Q170 73 181 74 M165 92 Q171 85 181 85'],
        [violet, 'M228 141 Q214 142 208 135 Q204 128 214 124 Q205 121 211 115 Q217 111 223 116 Q224 105 231 107 Q236 108 236 116 Q245 110 249 117 Q253 125 243 127 Q249 133 242 137 Q236 141 228 141 Z M214 126 Q222 126 226 135 M227 117 Q226 122 231 125 Q237 120 245 121 M231 136 Q235 129 242 131']
      ]
    }
  ].map(item => Object.freeze({ region: 'summer', ...item, art: new URL(`observations/${item.id}.webp`, base).href }));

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

  function open({ id, region, onClose = noop, onSeek = noop, onCue = noop } = {}) {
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
    const regionNames = Object.keys(regions);
    let currentRegion = regionNames.includes(region) ? region : 'summer';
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

    function showIndex(focusId, focusTab = false) {
      const regionItems = items.filter(item => item.region === currentRegion);
      const count = regionItems.filter(item => recorded.has(item.id)).length;
      subtitle.textContent = `Зарисовки ${count} из ${regionItems.length}`;
      title.textContent = 'Наблюдения';
      body.innerHTML = `
        <div role="tablist" class="forest-notes__regions" aria-label="Регионы наблюдений">${regionNames.map(key => {
          const selected = key === currentRegion;
          return `<button type="button" role="tab" id="notes-tab-${key}" aria-controls="notes-region" aria-selected="${selected}" tabindex="${selected ? '0' : '-1'}" data-region="${key}">${regions[key]}</button>`;
        }).join('')}</div>
        <div role="tabpanel" id="notes-region" aria-labelledby="notes-tab-${currentRegion}" class="forest-notes__contents${currentRegion === 'siberia' ? ' forest-notes__contents--siberia' : ''}">${Object.entries(categories).map(([category, label]) => {
        const rows = regionItems.filter(item => item.category === category);
        if (!rows.length) return '';
        return `<section class="forest-notes__category forest-notes__category--${category}" aria-labelledby="notes-${category}">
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
      for (const tab of body.querySelectorAll('[data-region]')) {
        tab.addEventListener('click', () => selectRegion(tab.dataset.region));
        tab.addEventListener('keydown', event => {
          const index = regionNames.indexOf(currentRegion);
          switch (event.key) {
            case 'ArrowLeft':
            case 'ArrowRight': {
              const step = event.key === 'ArrowLeft' ? -1 : 1;
              selectRegion(regionNames[(index + step + regionNames.length) % regionNames.length]);
              break;
            }
            case 'Home': selectRegion(regionNames[0]); break;
            case 'End': selectRegion(regionNames[regionNames.length - 1]); break;
            default: return;
          }
          event.preventDefault();
        });
      }
      for (const button of body.querySelectorAll('[data-id]')) {
        button.addEventListener('click', () => {
          const item = byId.get(button.dataset.id);
          if (recorded.has(item.id)) showEntry(item, true);
          else dismiss(item.id);
        });
      }
      dialog.scrollTop = 0;
      const returnButton = focusId && body.querySelector(`[data-id="${focusId}"]`);
      const activeTab = focusTab && body.querySelector('[aria-selected="true"]');
      (returnButton || activeTab || title).focus();
    }

    function selectRegion(region) {
      if (currentRegion === region) return;
      currentRegion = region;
      showIndex(null, true);
    }

    function showEntry(item, fromIndex = false) {
      currentRegion = item.region;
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
