/* ============================================================================
 * TooToo 顶部像素头图：按当前装备的小家切换昼夜场景（230x54 像素网格，每格 2px）
 * ----------------------------------------------------------------------------
 * 左侧 x=0..76 的上半部保持干净的天空，保证 TooToo 标题与等级条在昼夜下都清晰；
 * 但地面 / 水面 / 道路 / 雪地等底部地形必须从 x=0 连续延伸到 x=230，不能在 x=76 处断开。
 * 右侧 x=76..230 展示每套小家的建筑轮廓、材质、窗光与周边环境。
 * moganshan_cabin（莫干山原木屋）保留原始「山间一日」木屋场景。
 * 新增小家到 ui/tootoo_catalog.js 时，必须在本文件同步补上昼夜场景（单测强制）。
 * ========================================================================== */
(function (global) {
  "use strict";
  const W = 230, H = 54, GY = 46;

  const MOGANSHAN_CABIN = "<g class=\"day-sky\">\n<path fill=\"#dff4f4\" d=\"M0 0h230v54h-230Z\"/>\n<path fill=\"#f8ffff\" d=\"M72 21h5v-2h3v-2h7v-3h3v-2h7v2h3v3h3v2h5v2H72ZM141 11h5V9h3V7h7v2h3v1h5v2h-23ZM200 14h7v-3h5V8h7v2h3v2h8v4h-30ZM66 23h15v1h-15ZM126 7h9v1h-9ZM130 6h9v1h-9Z\"/>\n<path fill=\"#fff0b8\" d=\"M109 4h7v1h2v2h2v2h1v7h-1v2h-2v2h-2v1h-7v-1h-2v-2h-2v-2h-1V9h1V7h2V5h2Z\"/>\n<path fill=\"#ffc65b\" d=\"M110 6h5v1h2v2h2v7h-2v2h-2v1h-5v-1h-2v-2h-2V9h2V7h2Z\"/>\n<path fill=\"#f8ffff\" d=\"M115 16h13v1h-13ZM119 15h5v1h-5Z\"/>\n</g><g class=\"night-sky\">\n<path fill=\"#1c2c42\" d=\"M0 0h230v54h-230Z\"/>\n<path fill=\"#fff0aa\" d=\"M71 10h1v1h-1Z\"/>\n<path fill=\"#608a9c\" d=\"M85 19h1v1h-1ZM93 6h1v1h-1Z\"/>\n<path fill=\"#fff0aa\" d=\"M105 21h1v1h-1Z\"/>\n<path fill=\"#608a9c\" d=\"M122 5h1v1h-1ZM131 14h1v1h-1Z\"/>\n<path fill=\"#fff0aa\" d=\"M140 4h1v1h-1Z\"/>\n<path fill=\"#608a9c\" d=\"M149 10h1v1h-1ZM156 6h1v1h-1Z\"/>\n<path fill=\"#fff0aa\" d=\"M163 16h1v1h-1Z\"/>\n<path fill=\"#608a9c\" d=\"M184 4h1v1h-1ZM211 7h1v1h-1Z\"/>\n<path fill=\"#fff0aa\" d=\"M226 3h1v1h-1Z\"/>\n<path fill=\"#608a9c\" d=\"M220 16h1v1h-1ZM41 6h1v1h-1Z\"/>\n<path fill=\"#fff0aa\" d=\"M78 25h1v1h-1Z\"/>\n<path fill=\"#608a9c\" d=\"M100 12h1v1h-1ZM118 24h1v1h-1Z\"/>\n<path fill=\"#fff0aa\" d=\"M126 19h1v1h-1ZM78 6h3v1h-3ZM79 5h1v3h-1ZM93 16h3v1h-3ZM94 15h1v3h-1ZM129 8h3v1h-3ZM130 7h1v3h-1ZM157 13h3v1h-3ZM158 12h1v3h-1ZM206 12h3v1h-3ZM207 11h1v3h-1ZM220 5h3v1h-3ZM221 4h1v3h-1ZM110 5h5v1h-3v2h-2v6h2v2h3v1h4v-2h1v2h-2v2h-2v1h-7v-1h-2v-2h-2v-2h-1V9h2V7h2V6h2Z\"/>\n</g>\n<!-- Mountains and lake -->\n<path fill=\"var(--scene-1,#c4e6e5)\" d=\"M64 38h7v-2h5v-2h6v-3h5v-2h3v-2h3v-2h4v-2h5v2h3v2h4v2h6v-2h3v-2h3v-2h3v-2h3v-2h3v-2h5v2h3v2h3v2h3v2h3v2h4v-2h4v-2h3v-2h4v-2h3v-2h6v3h5v3h4v3h25v-2h8v-3h7v-2h10v22H64Z\"/>\n<path fill=\"var(--scene-2,#afdcd9)\" d=\"M76 39h6v-2h9v-2h6v-2h6v-2h4v-2h4v-2h6v2h4v2h4v2h6v-2h4v-2h4v-2h5v-2h5v-2h6v2h5v2h5v2h7v10Z\"/>\n<path fill=\"var(--scene-3,#86c8c4)\" d=\"M83 39h4v-2h8v-1h10v-2h14v1h12v-2h16v-3h83v10Z\"/>\n<path fill=\"var(--scene-4,#93d3d5)\" d=\"M78 38h133v13h-133Z\"/>\n<path fill=\"var(--scene-5,#c4eeea)\" d=\"M80 38h40v1h-40ZM104 41h11v1h-11ZM96 44h12v1h-12ZM117 40h7v1h-7ZM112 43h7v1h-7Z\"/>\n<path fill=\"var(--scene-6,#f8ffff)\" d=\"M109 39h7v1h-7ZM111 41h4v1h-4Z\"/>\n<path fill=\"var(--scene-7,#dff4f4)\" d=\"M0 31h76v4h4v2h5v3h6v3h4v2h8v4h9v5H0Z\"/>\n<path fill=\"var(--scene-3,#86c8c4)\" d=\"M228 9h1v1h-1ZM228 10h1v1h-1ZM228 11h1v1h-1ZM215 12h1v1h-1ZM228 12h1v1h-1ZM215 13h1v1h-1ZM227 13h2v1h-2ZM215 14h1v1h-1ZM227 14h2v1h-2ZM215 15h1v1h-1ZM227 15h2v1h-2ZM214 16h2v1h-2ZM226 16h3v1h-3ZM155 17h1v1h-1ZM214 17h2v1h-2ZM226 17h3v1h-3ZM155 18h1v1h-1ZM210 18h1v1h-1ZM214 18h2v1h-2ZM227 18h2v1h-2ZM155 19h1v1h-1ZM210 19h1v1h-1ZM215 19h1v1h-1ZM227 19h2v1h-2ZM155 20h1v1h-1ZM210 20h1v1h-1ZM214 20h2v1h-2ZM227 20h2v1h-2ZM150 21h1v1h-1ZM154 21h2v1h-2ZM209 21h2v1h-2ZM214 21h2v1h-2ZM226 21h3v1h-3ZM150 22h1v1h-1ZM154 22h2v1h-2ZM209 22h2v1h-2ZM214 22h2v1h-2ZM226 22h3v1h-3ZM150 23h1v1h-1ZM155 23h1v1h-1ZM210 23h1v1h-1ZM213 23h3v1h-3ZM226 23h3v1h-3ZM150 24h1v1h-1ZM154 24h2v1h-2ZM210 24h1v1h-1ZM213 24h3v1h-3ZM221 24h1v1h-1ZM225 24h4v1h-4ZM145 25h1v1h-1ZM150 25h1v1h-1ZM154 25h2v1h-2ZM209 25h2v1h-2ZM214 25h2v1h-2ZM221 25h1v1h-1ZM227 25h2v1h-2ZM97 26h1v1h-1ZM145 26h1v1h-1ZM150 26h1v1h-1ZM153 26h3v1h-3ZM209 26h2v1h-2ZM214 26h2v1h-2ZM221 26h1v1h-1ZM226 26h3v1h-3ZM97 27h1v1h-1ZM145 27h1v1h-1ZM149 27h2v1h-2ZM155 27h1v1h-1ZM161 27h1v1h-1ZM208 27h3v1h-3ZM213 27h3v1h-3ZM221 27h1v1h-1ZM226 27h3v1h-3ZM97 28h1v1h-1ZM145 28h1v1h-1ZM149 28h2v1h-2ZM154 28h2v1h-2ZM161 28h1v1h-1ZM210 28h1v1h-1ZM213 28h3v1h-3ZM221 28h1v1h-1ZM226 28h3v1h-3ZM97 29h1v1h-1ZM128 29h1v1h-1ZM144 29h2v1h-2ZM150 29h1v1h-1ZM154 29h2v1h-2ZM161 29h1v1h-1ZM209 29h2v1h-2ZM213 29h3v1h-3ZM221 29h1v1h-1ZM225 29h4v1h-4ZM93 30h1v1h-1ZM97 30h1v1h-1ZM145 30h1v1h-1ZM149 30h2v1h-2ZM154 30h2v1h-2ZM161 30h1v1h-1ZM209 30h2v1h-2ZM212 30h4v1h-4ZM220 30h2v1h-2ZM225 30h4v1h-4ZM93 31h1v1h-1ZM97 31h1v1h-1ZM128 31h1v1h-1ZM145 31h1v1h-1ZM149 31h2v1h-2ZM153 31h3v1h-3ZM161 31h1v1h-1ZM209 31h2v1h-2ZM221 31h1v1h-1ZM224 31h5v1h-5ZM97 32h1v1h-1ZM100 32h1v1h-1ZM124 32h1v1h-1ZM128 32h1v1h-1ZM145 32h1v1h-1ZM148 32h3v1h-3ZM161 32h1v1h-1ZM208 32h3v1h-3ZM221 32h1v1h-1ZM93 33h1v1h-1ZM96 33h2v1h-2ZM128 33h1v1h-1ZM144 33h2v1h-2ZM160 33h2v1h-2ZM220 33h2v1h-2ZM89 34h1v1h-1ZM100 34h1v1h-1ZM124 34h1v1h-1ZM128 34h1v1h-1Z\"/>\n<path fill=\"var(--scene-8,#6aa99a)\" d=\"M229 13h1v1h-1ZM229 14h1v1h-1ZM229 15h1v1h-1ZM216 16h1v1h-1ZM229 16h2v1h-2ZM216 17h1v1h-1ZM229 17h2v1h-2ZM216 18h1v1h-1ZM226 18h1v1h-1ZM229 18h2v1h-2ZM214 19h1v1h-1ZM216 19h1v1h-1ZM225 19h2v1h-2ZM229 19h3v1h-3ZM213 20h1v1h-1ZM216 20h2v1h-2ZM229 20h1v1h-1ZM156 21h1v1h-1ZM211 21h1v1h-1ZM216 21h1v1h-1ZM229 21h2v1h-2ZM156 22h1v1h-1ZM211 22h1v1h-1ZM216 22h1v1h-1ZM229 22h2v1h-2ZM154 23h1v1h-1ZM156 23h1v1h-1ZM209 23h1v1h-1ZM211 23h1v1h-1ZM216 23h2v1h-2ZM229 23h2v1h-2ZM153 24h1v1h-1ZM156 24h2v1h-2ZM208 24h2v1h-2ZM211 24h2v1h-2ZM216 24h2v1h-2ZM229 24h3v1h-3ZM156 25h1v1h-1ZM211 25h1v1h-1ZM213 25h1v1h-1ZM216 25h2v1h-2ZM225 25h2v1h-2ZM229 25h3v1h-3ZM149 26h1v1h-1ZM151 26h1v1h-1ZM156 26h2v1h-2ZM211 26h3v1h-3ZM216 26h3v1h-3ZM224 26h2v1h-2ZM229 26h4v1h-4ZM151 27h1v1h-1ZM153 27h2v1h-2ZM156 27h2v1h-2ZM211 27h2v1h-2ZM216 27h2v1h-2ZM229 27h2v1h-2ZM151 28h3v1h-3ZM156 28h3v1h-3ZM208 28h2v1h-2ZM211 28h2v1h-2ZM216 28h2v1h-2ZM220 28h1v1h-1ZM222 28h1v1h-1ZM229 28h2v1h-2ZM96 29h1v1h-1ZM98 29h1v1h-1ZM146 29h1v1h-1ZM149 29h1v1h-1ZM151 29h1v1h-1ZM156 29h1v1h-1ZM207 29h2v1h-2ZM211 29h2v1h-2ZM216 29h2v1h-2ZM229 29h3v1h-3ZM128 30h1v1h-1ZM144 30h1v1h-1ZM146 30h1v1h-1ZM148 30h1v1h-1ZM151 30h2v1h-2ZM156 30h1v1h-1ZM160 30h1v1h-1ZM162 30h1v1h-1ZM211 30h1v1h-1ZM216 30h3v1h-3ZM222 30h1v1h-1ZM229 30h3v1h-3ZM100 31h1v1h-1ZM124 31h1v1h-1ZM127 31h1v1h-1ZM129 31h1v1h-1ZM143 31h2v1h-2ZM146 31h2v1h-2ZM151 31h1v1h-1ZM156 31h2v1h-2ZM211 31h8v1h-8ZM220 31h1v1h-1ZM222 31h1v1h-1ZM229 31h4v1h-4ZM89 32h1v1h-1ZM93 32h1v1h-1ZM96 32h1v1h-1ZM98 32h1v1h-1ZM151 32h7v1h-7ZM160 32h1v1h-1ZM162 32h1v1h-1ZM211 32h10v1h-10ZM222 32h11v1h-11ZM89 33h1v1h-1ZM92 33h1v1h-1ZM94 33h1v1h-1ZM98 33h1v1h-1ZM100 33h1v1h-1ZM124 33h1v1h-1ZM146 33h1v1h-1ZM148 33h11v1h-11ZM162 33h1v1h-1ZM208 33h5v1h-5ZM215 33h1v1h-1ZM222 33h12v1h-12ZM88 34h1v1h-1ZM90 34h1v1h-1ZM93 34h1v1h-1ZM96 34h4v1h-4ZM101 34h1v1h-1ZM123 34h1v1h-1ZM125 34h1v1h-1ZM127 34h1v1h-1ZM129 34h1v1h-1ZM144 34h10v1h-10ZM155 34h1v1h-1ZM160 34h3v1h-3ZM207 34h7v1h-7ZM215 34h1v1h-1ZM220 34h3v1h-3ZM228 34h1v1h-1ZM89 35h1v1h-1ZM92 35h9v1h-9ZM124 35h1v1h-1ZM128 35h1v1h-1ZM143 35h5v1h-5ZM150 35h1v1h-1ZM155 35h1v1h-1ZM159 35h5v1h-5ZM210 35h1v1h-1ZM215 35h1v1h-1ZM219 35h5v1h-5ZM228 35h1v1h-1ZM88 36h3v1h-3ZM93 36h1v1h-1ZM97 36h1v1h-1ZM99 36h3v1h-3ZM123 36h3v1h-3ZM127 36h3v1h-3ZM145 36h1v1h-1ZM150 36h1v1h-1ZM155 36h1v1h-1ZM161 36h1v1h-1ZM210 36h1v1h-1ZM215 36h1v1h-1ZM221 36h1v1h-1ZM228 36h1v1h-1ZM89 37h1v1h-1ZM93 37h1v1h-1ZM97 37h1v1h-1ZM100 37h1v1h-1ZM124 37h1v1h-1ZM128 37h1v1h-1ZM145 37h1v1h-1ZM150 37h1v1h-1ZM155 37h1v1h-1ZM161 37h1v1h-1ZM210 37h1v1h-1ZM215 37h1v1h-1ZM221 37h1v1h-1ZM228 37h1v1h-1ZM89 38h1v1h-1ZM93 38h1v1h-1ZM97 38h1v1h-1ZM100 38h1v1h-1ZM124 38h1v1h-1ZM128 38h1v1h-1ZM145 38h1v1h-1ZM150 38h1v1h-1ZM155 38h1v1h-1ZM161 38h1v1h-1ZM210 38h1v1h-1ZM215 38h1v1h-1ZM221 38h1v1h-1ZM228 38h1v1h-1Z\"/>\n<path fill=\"var(--scene-9,#61a07a)\" d=\"M0 51h11v-1h9v1h15v-1h11v-1h10v1h14v-2h6v-2h11v-2h8v1h9v1h12v-2h8v-2h10v-2h9v-2h19v1h43v-3h25v18H0Z\"/>\n<path fill=\"var(--scene-10,#b7d989)\" d=\"M0 52h14v-1h9v1h15v-1h20v1h12v-2h14v-2h18v1h13v-2h9v-2h12v-2h27v-2h47v2h20v11H0Z\"/>\n<path fill=\"var(--scene-12,#3e8069)\" d=\"M230 4h1v1h-1ZM230 5h1v1h-1ZM230 6h1v1h-1ZM161 7h1v1h-1ZM216 7h1v1h-1ZM230 7h1v1h-1ZM161 8h1v1h-1ZM216 8h1v1h-1ZM229 8h2v1h-2ZM161 9h1v1h-1ZM216 9h1v1h-1ZM229 9h2v1h-2ZM161 10h1v1h-1ZM216 10h1v1h-1ZM229 10h2v1h-2ZM160 11h2v1h-2ZM215 11h2v1h-2ZM228 11h3v1h-3ZM160 12h2v1h-2ZM215 12h2v1h-2ZM228 12h3v1h-3ZM160 13h2v1h-2ZM215 13h2v1h-2ZM228 13h3v1h-3ZM160 14h2v1h-2ZM208 14h1v1h-1ZM215 14h2v1h-2ZM227 14h4v1h-4ZM159 15h3v1h-3ZM208 15h1v1h-1ZM214 15h3v1h-3ZM227 15h4v1h-4ZM159 16h3v1h-3ZM208 16h1v1h-1ZM214 16h3v1h-3ZM229 16h2v1h-2ZM152 17h1v1h-1ZM160 17h2v1h-2ZM208 17h1v1h-1ZM214 17h3v1h-3ZM229 17h2v1h-2ZM152 18h1v1h-1ZM160 18h2v1h-2ZM207 18h2v1h-2ZM215 18h2v1h-2ZM226 18h1v1h-1ZM228 18h3v1h-3ZM152 19h1v1h-1ZM159 19h3v1h-3ZM207 19h2v1h-2ZM215 19h2v1h-2ZM226 19h1v1h-1ZM228 19h3v1h-3ZM152 20h1v1h-1ZM159 20h3v1h-3ZM207 20h2v1h-2ZM214 20h3v1h-3ZM226 20h1v1h-1ZM228 20h3v1h-3ZM151 21h2v1h-2ZM159 21h3v1h-3ZM208 21h1v1h-1ZM214 21h3v1h-3ZM226 21h5v1h-5ZM151 22h2v1h-2ZM158 22h4v1h-4ZM207 22h2v1h-2ZM213 22h4v1h-4ZM225 22h6v1h-6ZM151 23h2v1h-2ZM158 23h4v1h-4ZM207 23h2v1h-2ZM213 23h4v1h-4ZM225 23h6v1h-6ZM152 24h1v1h-1ZM160 24h2v1h-2ZM207 24h2v1h-2ZM213 24h4v1h-4ZM225 24h6v1h-6ZM151 25h2v1h-2ZM159 25h3v1h-3ZM206 25h3v1h-3ZM212 25h5v1h-5ZM226 25h5v1h-5ZM151 26h2v1h-2ZM159 26h3v1h-3ZM206 26h3v1h-3ZM214 26h3v1h-3ZM225 26h1v1h-1ZM228 26h3v1h-3ZM151 27h2v1h-2ZM158 27h4v1h-4ZM207 27h2v1h-2ZM214 27h3v1h-3ZM227 27h4v1h-4ZM150 28h3v1h-3ZM158 28h4v1h-4ZM207 28h2v1h-2ZM213 28h4v1h-4ZM225 28h6v1h-6ZM150 29h3v1h-3ZM157 29h5v1h-5ZM206 29h3v1h-3ZM213 29h4v1h-4ZM224 29h7v1h-7ZM151 30h2v1h-2ZM157 30h5v1h-5ZM206 30h3v1h-3ZM213 30h4v1h-4ZM224 30h7v1h-7ZM119 31h1v1h-1ZM151 31h2v1h-2ZM156 31h6v1h-6ZM206 31h3v1h-3ZM212 31h5v1h-5ZM225 31h6v1h-6ZM89 32h1v1h-1ZM119 32h1v1h-1ZM150 32h3v1h-3ZM205 32h4v1h-4ZM212 32h5v1h-5ZM225 32h6v1h-6ZM89 33h1v1h-1ZM119 33h1v1h-1ZM150 33h3v1h-3ZM211 33h6v1h-6ZM224 33h7v1h-7ZM89 34h1v1h-1ZM119 34h1v1h-1ZM150 34h3v1h-3ZM224 34h7v1h-7ZM89 35h1v1h-1ZM119 35h1v1h-1ZM149 35h4v1h-4ZM89 36h1v1h-1ZM119 36h1v1h-1ZM89 37h1v1h-1ZM119 37h1v1h-1ZM83 38h1v1h-1ZM89 38h1v1h-1ZM118 38h2v1h-2ZM83 39h1v1h-1ZM88 39h2v1h-2ZM83 41h1v1h-1Z\"/>\n<path fill=\"var(--scene-11,#265950)\" d=\"M231 8h1v1h-1ZM231 9h1v1h-1ZM231 10h1v1h-1ZM162 11h1v1h-1ZM217 11h1v1h-1ZM231 11h2v1h-2ZM162 12h1v1h-1ZM217 12h1v1h-1ZM231 12h2v1h-2ZM162 13h1v1h-1ZM217 13h1v1h-1ZM231 13h2v1h-2ZM162 14h1v1h-1ZM217 14h1v1h-1ZM231 14h3v1h-3ZM162 15h2v1h-2ZM217 15h2v1h-2ZM231 15h3v1h-3ZM162 16h2v1h-2ZM217 16h2v1h-2ZM227 16h2v1h-2ZM231 16h3v1h-3ZM159 17h1v1h-1ZM162 17h2v1h-2ZM217 17h2v1h-2ZM226 17h3v1h-3ZM231 17h4v1h-4ZM158 18h2v1h-2ZM162 18h3v1h-3ZM209 18h1v1h-1ZM214 18h1v1h-1ZM217 18h2v1h-2ZM231 18h2v1h-2ZM162 19h2v1h-2ZM209 19h1v1h-1ZM213 19h2v1h-2ZM217 19h3v1h-3ZM231 19h2v1h-2ZM162 20h2v1h-2ZM209 20h1v1h-1ZM217 20h2v1h-2ZM231 20h2v1h-2ZM153 21h1v1h-1ZM162 21h2v1h-2ZM207 21h1v1h-1ZM209 21h1v1h-1ZM217 21h2v1h-2ZM231 21h3v1h-3ZM153 22h1v1h-1ZM162 22h3v1h-3ZM206 22h1v1h-1ZM209 22h2v1h-2ZM217 22h3v1h-3ZM231 22h3v1h-3ZM153 23h1v1h-1ZM162 23h3v1h-3ZM209 23h1v1h-1ZM217 23h3v1h-3ZM231 23h3v1h-3ZM151 24h1v1h-1ZM153 24h1v1h-1ZM158 24h2v1h-2ZM162 24h3v1h-3ZM209 24h1v1h-1ZM217 24h3v1h-3ZM231 24h4v1h-4ZM150 25h1v1h-1ZM153 25h2v1h-2ZM157 25h2v1h-2ZM162 25h4v1h-4ZM209 25h2v1h-2ZM217 25h4v1h-4ZM225 25h1v1h-1ZM231 25h4v1h-4ZM153 26h1v1h-1ZM162 26h2v1h-2ZM209 26h2v1h-2ZM212 26h2v1h-2ZM217 26h4v1h-4ZM224 26h1v1h-1ZM226 26h2v1h-2ZM231 26h4v1h-4ZM153 27h1v1h-1ZM162 27h3v1h-3ZM206 27h1v1h-1ZM209 27h5v1h-5ZM217 27h5v1h-5ZM225 27h2v1h-2ZM231 27h5v1h-5ZM153 28h2v1h-2ZM162 28h3v1h-3ZM205 28h2v1h-2ZM209 28h3v1h-3ZM217 28h3v1h-3ZM231 28h3v1h-3ZM153 29h2v1h-2ZM162 29h4v1h-4ZM209 29h2v1h-2ZM217 29h3v1h-3ZM231 29h3v1h-3ZM150 30h1v1h-1ZM153 30h2v1h-2ZM162 30h4v1h-4ZM209 30h2v1h-2ZM217 30h3v1h-3ZM231 30h4v1h-4ZM149 31h2v1h-2ZM153 31h3v1h-3ZM162 31h5v1h-5ZM209 31h2v1h-2ZM217 31h4v1h-4ZM224 31h1v1h-1ZM231 31h4v1h-4ZM153 32h2v1h-2ZM156 32h11v1h-11ZM209 32h3v1h-3ZM217 32h4v1h-4ZM223 32h2v1h-2ZM231 32h5v1h-5ZM153 33h15v1h-15ZM205 33h6v1h-6ZM217 33h5v1h-5ZM231 33h5v1h-5ZM118 34h1v1h-1ZM120 34h1v1h-1ZM153 34h2v1h-2ZM161 34h1v1h-1ZM204 34h18v1h-18ZM231 34h6v1h-6ZM88 35h1v1h-1ZM90 35h1v1h-1ZM153 35h3v1h-3ZM161 35h1v1h-1ZM208 35h1v1h-1ZM210 35h13v1h-13ZM224 35h13v1h-13ZM149 36h7v1h-7ZM161 36h1v1h-1ZM208 36h1v1h-1ZM216 36h1v1h-1ZM223 36h15v1h-15ZM118 37h1v1h-1ZM120 37h1v1h-1ZM148 37h9v1h-9ZM161 37h1v1h-1ZM208 37h1v1h-1ZM216 37h1v1h-1ZM223 37h8v1h-8ZM88 38h1v1h-1ZM90 38h1v1h-1ZM120 38h1v1h-1ZM152 38h1v1h-1ZM161 38h1v1h-1ZM208 38h1v1h-1ZM216 38h1v1h-1ZM222 38h9v1h-9ZM90 39h1v1h-1ZM118 39h3v1h-3ZM152 39h1v1h-1ZM161 39h1v1h-1ZM208 39h1v1h-1ZM216 39h1v1h-1ZM226 39h1v1h-1ZM230 39h1v1h-1ZM83 40h1v1h-1ZM88 40h3v1h-3ZM117 40h5v1h-5ZM152 40h1v1h-1ZM161 40h1v1h-1ZM226 40h1v1h-1ZM230 40h1v1h-1ZM82 41h1v1h-1ZM84 41h1v1h-1ZM87 41h5v1h-5ZM119 41h1v1h-1ZM152 41h1v1h-1ZM226 41h1v1h-1ZM230 41h1v1h-1ZM83 42h1v1h-1ZM89 42h1v1h-1ZM119 42h1v1h-1ZM216 42h1v1h-1ZM226 42h1v1h-1ZM230 42h1v1h-1ZM82 43h3v1h-3ZM89 43h1v1h-1ZM119 43h1v1h-1ZM226 43h1v1h-1ZM230 43h1v1h-1ZM83 44h1v1h-1ZM89 44h1v1h-1ZM83 45h1v1h-1ZM83 46h1v1h-1Z\"/>\n<path fill=\"var(--scene-14,#ffce83)\" d=\"M201 39h1v1h-1ZM205 39h1v1h-1ZM209 39h1v1h-1ZM213 39h1v1h-1ZM217 39h1v1h-1ZM221 39h1v1h-1ZM201 40h1v1h-1ZM203 40h3v1h-3ZM207 40h3v1h-3ZM211 40h3v1h-3ZM215 40h3v1h-3ZM219 40h3v1h-3ZM201 41h1v1h-1ZM205 41h1v1h-1ZM209 41h1v1h-1ZM213 41h1v1h-1ZM217 41h1v1h-1ZM221 41h1v1h-1ZM201 42h1v1h-1ZM205 42h1v1h-1ZM209 42h1v1h-1ZM213 42h1v1h-1ZM217 42h1v1h-1ZM221 42h1v1h-1ZM95 43h1v1h-1ZM99 43h1v1h-1ZM103 43h1v1h-1ZM107 43h1v1h-1ZM111 43h1v1h-1ZM115 43h1v1h-1ZM95 44h1v1h-1ZM97 44h3v1h-3ZM101 44h3v1h-3ZM105 44h3v1h-3ZM109 44h3v1h-3ZM113 44h3v1h-3ZM95 45h1v1h-1ZM99 45h1v1h-1ZM103 45h1v1h-1ZM107 45h1v1h-1ZM111 45h1v1h-1ZM115 45h1v1h-1ZM95 46h1v1h-1ZM99 46h1v1h-1ZM103 46h1v1h-1ZM107 46h1v1h-1ZM111 46h1v1h-1ZM115 46h1v1h-1Z\"/>\n<path fill=\"var(--scene-13,#693d36)\" d=\"M202 39h1v1h-1ZM206 39h1v1h-1ZM210 39h1v1h-1ZM214 39h1v1h-1ZM218 39h1v1h-1ZM222 39h1v1h-1ZM202 40h1v1h-1ZM206 40h1v1h-1ZM210 40h1v1h-1ZM214 40h1v1h-1ZM218 40h1v1h-1ZM222 40h1v1h-1ZM202 41h3v1h-3ZM206 41h3v1h-3ZM210 41h3v1h-3ZM214 41h3v1h-3ZM218 41h3v1h-3ZM222 41h1v1h-1ZM202 42h1v1h-1ZM206 42h1v1h-1ZM210 42h1v1h-1ZM214 42h1v1h-1ZM218 42h1v1h-1ZM222 42h1v1h-1ZM96 43h1v1h-1ZM100 43h1v1h-1ZM104 43h1v1h-1ZM108 43h1v1h-1ZM112 43h1v1h-1ZM116 43h1v1h-1ZM201 43h2v1h-2ZM205 43h2v1h-2ZM209 43h2v1h-2ZM213 43h2v1h-2ZM217 43h2v1h-2ZM221 43h2v1h-2ZM96 44h1v1h-1ZM100 44h1v1h-1ZM104 44h1v1h-1ZM108 44h1v1h-1ZM112 44h1v1h-1ZM116 44h1v1h-1ZM96 45h3v1h-3ZM100 45h3v1h-3ZM104 45h3v1h-3ZM108 45h3v1h-3ZM112 45h3v1h-3ZM116 45h1v1h-1ZM96 46h1v1h-1ZM100 46h1v1h-1ZM104 46h1v1h-1ZM108 46h1v1h-1ZM112 46h1v1h-1ZM116 46h1v1h-1ZM95 47h2v1h-2ZM99 47h2v1h-2ZM103 47h2v1h-2ZM107 47h2v1h-2ZM111 47h2v1h-2ZM115 47h2v1h-2Z\"/>\n<!-- Log cabin -->\n<g transform=\"translate(164 8)\">\n<path fill=\"var(--scene-13,#693d36)\" d=\"M3 15h35v21h-35Z\"/>\n<path fill=\"var(--scene-15,#c57b46)\" d=\"M4 16h33v18h-33Z\"/>\n<path fill=\"var(--scene-16,#e7a45f)\" d=\"M4 17h20v17h-20Z\"/>\n<path fill=\"var(--scene-15,#c57b46)\" d=\"M4 19h20v1h-20ZM4 22h20v1h-20ZM4 25h20v1h-20ZM4 28h20v1h-20ZM4 31h20v1h-20Z\"/>\n<path fill=\"var(--scene-13,#693d36)\" d=\"M23 18h2v17h-2ZM5 18h1v17h-1ZM35 18h1v17h-1ZM26 2h6v12h-6Z\"/>\n<path fill=\"var(--scene-15,#c57b46)\" d=\"M27 3h4v9h-4Z\"/>\n<path fill=\"var(--scene-13,#693d36)\" d=\"M25 1h8v3h-8Z\"/>\n<path fill=\"var(--scene-16,#e7a45f)\" d=\"M26 2h6v1h-6Z\"/>\n<path fill=\"var(--scene-17,#f8ffff)\" d=\"M29 0h3v1h-3ZM29 -1h2v1h-2ZM30 -2h3v1h-3ZM30 -3h2v1h-2ZM31 -4h3v1h-3ZM31 -5h2v1h-2ZM32 -6h3v1h-3Z\"/>\n<path fill=\"var(--scene-13,#693d36)\" d=\"M13 3h20v3h-20Z\"/>\n<path fill=\"var(--scene-18,#e76c37)\" d=\"M14 4h17v2h-17Z\"/>\n<path fill=\"var(--scene-19,#b64f32)\" d=\"M15 5h16v1h-16Z\"/>\n<path fill=\"var(--scene-13,#693d36)\" d=\"M11 5h23v3h-23Z\"/>\n<path fill=\"var(--scene-18,#e76c37)\" d=\"M12 6h20v2h-20Z\"/>\n<path fill=\"var(--scene-19,#b64f32)\" d=\"M13 7h19v1h-19Z\"/>\n<path fill=\"var(--scene-20,#ff9d4c)\" d=\"M13 6h3v1h-3Z\"/>\n<path fill=\"var(--scene-19,#b64f32)\" d=\"M27 6h2v1h-2Z\"/>\n<path fill=\"var(--scene-13,#693d36)\" d=\"M9 7h26v3h-26Z\"/>\n<path fill=\"var(--scene-18,#e76c37)\" d=\"M10 8h23v2h-23Z\"/>\n<path fill=\"var(--scene-19,#b64f32)\" d=\"M11 9h22v1h-22Z\"/>\n<path fill=\"var(--scene-20,#ff9d4c)\" d=\"M11 8h3v1h-3Z\"/>\n<path fill=\"var(--scene-19,#b64f32)\" d=\"M29 8h2v1h-2Z\"/>\n<path fill=\"var(--scene-13,#693d36)\" d=\"M7 9h29v3h-29Z\"/>\n<path fill=\"var(--scene-18,#e76c37)\" d=\"M8 10h26v2h-26Z\"/>\n<path fill=\"var(--scene-19,#b64f32)\" d=\"M9 11h25v1h-25Z\"/>\n<path fill=\"var(--scene-20,#ff9d4c)\" d=\"M9 10h3v1h-3Z\"/>\n<path fill=\"var(--scene-19,#b64f32)\" d=\"M25 10h2v1h-2Z\"/>\n<path fill=\"var(--scene-13,#693d36)\" d=\"M5 11h32v3h-32Z\"/>\n<path fill=\"var(--scene-18,#e76c37)\" d=\"M6 12h29v2h-29Z\"/>\n<path fill=\"var(--scene-19,#b64f32)\" d=\"M7 13h28v1h-28Z\"/>\n<path fill=\"var(--scene-20,#ff9d4c)\" d=\"M7 12h3v1h-3Z\"/>\n<path fill=\"var(--scene-19,#b64f32)\" d=\"M27 12h2v1h-2Z\"/>\n<path fill=\"var(--scene-13,#693d36)\" d=\"M3 13h35v3h-35Z\"/>\n<path fill=\"var(--scene-18,#e76c37)\" d=\"M4 14h32v2h-32Z\"/>\n<path fill=\"var(--scene-19,#b64f32)\" d=\"M5 15h31v1h-31Z\"/>\n<path fill=\"var(--scene-20,#ff9d4c)\" d=\"M5 14h3v1h-3Z\"/>\n<path fill=\"var(--scene-19,#b64f32)\" d=\"M29 14h2v1h-2Z\"/>\n<path fill=\"var(--scene-13,#693d36)\" d=\"M1 15h38v3h-38Z\"/>\n<path fill=\"var(--scene-18,#e76c37)\" d=\"M2 16h35v2h-35Z\"/>\n<path fill=\"var(--scene-19,#b64f32)\" d=\"M3 17h34v1h-34Z\"/>\n<path fill=\"var(--scene-20,#ff9d4c)\" d=\"M3 16h3v1h-3Z\"/>\n<path fill=\"var(--scene-19,#b64f32)\" d=\"M25 16h2v1h-2Z\"/>\n<path fill=\"var(--scene-13,#693d36)\" d=\"M-1 17h41v3h-41Z\"/>\n<path fill=\"var(--scene-18,#e76c37)\" d=\"M0 18h38v2h-38Z\"/>\n<path fill=\"var(--scene-19,#b64f32)\" d=\"M1 19h37v1h-37Z\"/>\n<path fill=\"var(--scene-20,#ff9d4c)\" d=\"M1 18h3v1h-3Z\"/>\n<path fill=\"var(--scene-19,#b64f32)\" d=\"M27 18h2v1h-2Z\"/>\n<path fill=\"var(--scene-13,#693d36)\" d=\"M-3 19h44v3h-44Z\"/>\n<path fill=\"var(--scene-18,#e76c37)\" d=\"M-2 20h41v2h-41Z\"/>\n<path fill=\"var(--scene-19,#b64f32)\" d=\"M-1 21h40v1h-40Z\"/>\n<path fill=\"var(--scene-20,#ff9d4c)\" d=\"M-1 20h3v1h-3Z\"/>\n<path fill=\"var(--scene-19,#b64f32)\" d=\"M29 20h2v1h-2Z\"/>\n<path fill=\"var(--scene-13,#693d36)\" d=\"M-3 21h44v1h-44Z\"/>\n<path fill=\"var(--scene-19,#b64f32)\" d=\"M23 20h17v1h-17Z\"/>\n<path fill=\"var(--scene-13,#693d36)\" d=\"M13 4h3v3h-3Z\"/>\n<path fill=\"var(--scene-14,#ffce83)\" d=\"M14 5h1v2h-1Z\"/>\n<path fill=\"var(--scene-13,#693d36)\" d=\"M11 6h7v3h-7Z\"/>\n<path fill=\"var(--scene-14,#ffce83)\" d=\"M12 7h5v2h-5Z\"/>\n<path fill=\"var(--scene-13,#693d36)\" d=\"M9 8h11v3h-11Z\"/>\n<path fill=\"var(--scene-14,#ffce83)\" d=\"M10 9h9v2h-9Z\"/>\n<path fill=\"var(--scene-13,#693d36)\" d=\"M7 10h15v3h-15Z\"/>\n<path fill=\"var(--scene-14,#ffce83)\" d=\"M8 11h13v2h-13Z\"/>\n<path fill=\"var(--scene-13,#693d36)\" d=\"M5 12h19v3h-19Z\"/>\n<path fill=\"var(--scene-14,#ffce83)\" d=\"M6 13h17v2h-17Z\"/>\n<path fill=\"var(--scene-13,#693d36)\" d=\"M3 14h23v3h-23Z\"/>\n<path fill=\"var(--scene-14,#ffce83)\" d=\"M4 15h21v2h-21Z\"/>\n<path fill=\"var(--scene-13,#693d36)\" d=\"M1 16h27v3h-27Z\"/>\n<path fill=\"var(--scene-14,#ffce83)\" d=\"M2 17h25v2h-25Z\"/>\n<path fill=\"var(--scene-13,#693d36)\" d=\"M-1 18h31v3h-31Z\"/>\n<path fill=\"var(--scene-14,#ffce83)\" d=\"M0 19h29v2h-29Z\"/>\n<path fill=\"var(--scene-13,#693d36)\" d=\"M-3 20h35v3h-35Z\"/>\n<path fill=\"var(--scene-14,#ffce83)\" d=\"M-2 21h33v2h-33Z\"/>\n<path fill=\"var(--scene-13,#693d36)\" d=\"M3 21h22v1h-22ZM12 12h5v6h-5Z\"/>\n<path fill=\"var(--scene-21,#92ccce)\" d=\"M13 13h3v4h-3Z\"/>\n<path fill=\"var(--scene-13,#693d36)\" d=\"M14 13h1v4h-1ZM13 15h3v1h-3ZM16 24h7v11h-7Z\"/>\n<path fill=\"var(--scene-15,#c57b46)\" d=\"M17 25h5v9h-5Z\"/>\n<path fill=\"var(--scene-13,#693d36)\" d=\"M18 26h3v3h-3Z\"/>\n<path fill=\"var(--scene-21,#92ccce)\" d=\"M18 26h3v2h-3Z\"/>\n<path fill=\"var(--scene-22,#ffc65b)\" d=\"M20 30h1v1h-1Z\"/>\n<path fill=\"var(--scene-13,#693d36)\" d=\"M7 24h8v8h-8Z\"/>\n<path fill=\"var(--scene-21,#92ccce)\" d=\"M8 25h6v6h-6Z\"/>\n<path fill=\"var(--scene-23,#e4ffff)\" d=\"M8 25h2v2h-2ZM11 25h3v2h-3Z\"/>\n<path fill=\"var(--scene-13,#693d36)\" d=\"M10 25h1v6h-1ZM8 27h6v1h-6Z\"/>\n<path fill=\"var(--scene-14,#ffce83)\" d=\"M6 32h10v1h-10Z\"/>\n<path fill=\"var(--scene-13,#693d36)\" d=\"M7 33h8v1h-8ZM26 24h8v8h-8Z\"/>\n<path fill=\"var(--scene-21,#92ccce)\" d=\"M27 25h6v6h-6Z\"/>\n<path fill=\"var(--scene-23,#e4ffff)\" d=\"M27 25h2v2h-2ZM30 25h3v2h-3Z\"/>\n<path fill=\"var(--scene-13,#693d36)\" d=\"M29 25h1v6h-1ZM27 27h6v1h-6Z\"/>\n<path fill=\"var(--scene-14,#ffce83)\" d=\"M25 32h10v1h-10Z\"/>\n<path fill=\"var(--scene-13,#693d36)\" d=\"M26 33h8v1h-8ZM14 35h11v1h-11Z\"/>\n<path fill=\"var(--scene-16,#e7a45f)\" d=\"M15 35h9v1h-9Z\"/>\n<path fill=\"var(--scene-15,#c57b46)\" d=\"M13 36h13v1h-13Z\"/>\n<path fill=\"var(--scene-14,#ffce83)\" d=\"M14 36h11v1h-11Z\"/>\n</g>\n<path fill=\"var(--scene-24,#f5d99a)\" d=\"M180 45h9v1h-2v2h-4v2h-4v2h-2v2h-19v-2h8v-2h5v-2h6v-2h3Z\"/>\n<path fill=\"var(--scene-9,#61a07a)\" d=\"M127 47h21v2h-21ZM130 49h15v1h-15Z\"/>\n<path fill=\"var(--scene-12,#3e8069)\" d=\"M227 41h1v1h-1ZM231 41h1v1h-1ZM227 42h5v1h-5ZM157 43h1v1h-1ZM161 43h1v1h-1ZM198 43h1v1h-1ZM202 43h1v1h-1ZM220 43h1v1h-1ZM224 43h2v1h-2ZM229 43h3v1h-3ZM157 44h5v1h-5ZM198 44h5v1h-5ZM220 44h6v1h-6ZM227 44h6v1h-6ZM159 45h3v1h-3ZM196 45h1v1h-1ZM200 45h3v1h-3ZM208 45h1v1h-1ZM212 45h1v1h-1ZM218 45h1v1h-1ZM222 45h3v1h-3ZM228 45h5v1h-5ZM86 46h1v1h-1ZM115 46h1v1h-1ZM119 46h1v1h-1ZM150 46h1v1h-1ZM156 46h7v1h-7ZM196 46h7v1h-7ZM208 46h5v1h-5ZM218 46h8v1h-8ZM86 47h5v1h-5ZM115 47h5v1h-5ZM150 47h13v1h-13ZM196 47h8v1h-8ZM206 47h1v1h-1ZM210 47h3v1h-3ZM218 47h9v1h-9ZM73 48h1v1h-1ZM77 48h1v1h-1ZM84 48h1v1h-1ZM88 48h4v1h-4ZM102 48h1v1h-1ZM106 48h1v1h-1ZM117 48h3v1h-3ZM121 48h1v1h-1ZM148 48h1v1h-1ZM153 48h2v1h-2ZM167 48h1v1h-1ZM204 48h1v1h-1ZM206 48h8v1h-8ZM75 49h3v1h-3ZM84 49h8v1h-8ZM102 49h5v1h-5ZM113 49h8v1h-8ZM148 49h1v1h-1ZM151 49h5v1h-5ZM206 49h7v1h-7ZM71 50h1v1h-1ZM75 50h3v1h-3ZM84 50h8v1h-8ZM100 50h1v1h-1ZM104 50h3v1h-3ZM113 50h8v1h-8ZM151 50h5v1h-5ZM71 51h8v1h-8ZM100 51h7v1h-7ZM110 51h1v1h-1ZM195 51h1v1h-1ZM216 51h1v1h-1ZM67 52h1v1h-1ZM71 52h8v1h-8ZM100 52h8v1h-8ZM149 52h1v1h-1Z\"/>\n<path fill=\"var(--scene-25,#88be88)\" d=\"M228 41h3v1h-3ZM158 43h3v1h-3ZM199 43h3v1h-3ZM221 43h3v1h-3ZM226 43h3v1h-3ZM232 43h1v1h-1ZM156 45h3v1h-3ZM162 45h1v1h-1ZM197 45h3v1h-3ZM203 45h1v1h-1ZM209 45h3v1h-3ZM219 45h3v1h-3ZM87 46h3v1h-3ZM116 46h3v1h-3ZM151 46h3v1h-3ZM207 47h3v1h-3ZM213 47h1v1h-1ZM74 48h1v1h-1ZM85 48h3v1h-3ZM103 48h3v1h-3ZM115 48h2v1h-2ZM120 48h1v1h-1ZM149 48h2v1h-2ZM155 48h1v1h-1ZM72 50h3v1h-3ZM78 50h1v1h-1ZM101 50h3v1h-3ZM107 50h1v1h-1Z\"/>\n<path fill=\"var(--scene-20,#ff9d4c)\" d=\"M154 44h1v1h-1ZM226 44h1v1h-1ZM153 45h1v1h-1ZM155 45h1v1h-1ZM204 45h1v1h-1ZM225 45h1v1h-1ZM227 45h1v1h-1ZM154 46h1v1h-1ZM203 46h1v1h-1ZM205 46h1v1h-1ZM226 46h1v1h-1ZM204 47h1v1h-1ZM110 48h1v1h-1ZM216 48h1v1h-1ZM109 49h1v1h-1ZM111 49h1v1h-1ZM215 49h1v1h-1ZM217 49h1v1h-1ZM110 50h1v1h-1ZM216 50h1v1h-1Z\"/>\n<path fill=\"var(--scene-23,#e4ffff)\" d=\"M91 45h1v1h-1ZM121 45h1v1h-1ZM167 45h1v1h-1ZM90 46h1v1h-1ZM92 46h1v1h-1ZM120 46h1v1h-1ZM122 46h1v1h-1ZM166 46h1v1h-1ZM168 46h1v1h-1ZM91 47h1v1h-1ZM121 47h1v1h-1ZM167 47h1v1h-1ZM195 48h1v1h-1ZM67 49h1v1h-1ZM149 49h1v1h-1ZM194 49h1v1h-1ZM196 49h1v1h-1ZM66 50h1v1h-1ZM68 50h1v1h-1ZM148 50h1v1h-1ZM150 50h1v1h-1ZM195 50h1v1h-1ZM67 51h1v1h-1ZM149 51h1v1h-1Z\"/>\n<path fill=\"var(--scene-22,#ffc65b)\" d=\"M154 45h1v1h-1ZM226 45h1v1h-1ZM91 46h1v1h-1ZM121 46h1v1h-1ZM167 46h1v1h-1ZM204 46h1v1h-1ZM110 49h1v1h-1ZM195 49h1v1h-1ZM216 49h1v1h-1ZM67 50h1v1h-1ZM149 50h1v1h-1Z\"/>\n<path fill=\"var(--scene-9,#61a07a)\" d=\"M155 46h1v1h-1ZM227 46h1v1h-1ZM92 47h1v1h-1ZM122 47h1v1h-1ZM168 47h1v1h-1ZM205 47h1v1h-1ZM75 48h2v1h-2ZM113 48h2v1h-2ZM151 48h2v1h-2ZM202 48h2v1h-2ZM215 48h1v1h-1ZM96 50h1v1h-1ZM109 50h1v1h-1ZM111 50h1v1h-1ZM147 50h1v1h-1ZM196 50h1v1h-1ZM198 50h1v1h-1ZM217 50h1v1h-1ZM68 51h1v1h-1ZM150 51h1v1h-1ZM3 52h2v1h-2ZM41 52h2v1h-2ZM54 52h2v1h-2ZM79 52h2v1h-2ZM92 52h2v1h-2ZM219 52h2v1h-2Z\"/>\n<path fill=\"var(--scene-26,#e0eeaa)\" d=\"M73 49h2v1h-2ZM98 49h2v1h-2ZM112 49h1v1h-1ZM150 49h1v1h-1ZM200 49h2v1h-2ZM213 49h2v1h-2ZM94 51h2v1h-2ZM107 51h2v1h-2ZM196 51h2v1h-2ZM221 51h2v1h-2ZM1 53h1v1h-1ZM26 53h1v1h-1ZM39 53h1v1h-1ZM77 53h1v1h-1ZM90 53h1v1h-1ZM115 53h1v1h-1ZM204 53h1v1h-1ZM217 53h1v1h-1Z\"/>\n<path class=\"night-sky\" fill=\"#ffe395\" d=\"M90 37h1v1h-1ZM118 33h1v1h-1ZM154 28h1v1h-1ZM159 38h1v1h-1ZM214 33h1v1h-1ZM224 28h1v1h-1ZM108 48h1v1h-1ZM205 50h1v1h-1Z\"/>";

  function mk() { const g = new Array(W * H); g.fill(null); return g; }
  function P(g, x, y, c) { x |= 0; y |= 0; if (c && x >= 0 && x < W && y >= 0 && y < H) g[y * W + x] = c; }
  function R(g, x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(g, x + i, y + j, c); }
  function HL(g, x0, x1, y, c) { for (let x = x0; x <= x1; x++) P(g, x, y, c); }
  function VL(g, x, y0, y1, c) { for (let y = y0; y <= y1; y++) P(g, x, y, c); }
  function LN(g, x0, y0, x1, y1, c) {
    x0 |= 0; y0 |= 0; x1 |= 0; y1 |= 0;
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      P(g, x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
  function CIRC(g, cx, cy, r, c) {
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * 0.6) P(g, cx + x, cy + y, c);
  }
  function RING(g, cx, cy, r, c, t) {
    t = t || 1;
    for (let y = -r - 1; y <= r + 1; y++) for (let x = -r - 1; x <= r + 1; x++) {
      const d = Math.sqrt(x * x + y * y);
      if (d <= r + 0.5 && d > r - t - 0.3) P(g, cx + x, cy + y, c);
    }
  }
  function ELL(g, cx, cy, rx, ry, c) {
    for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) if ((x * x) / (rx * rx + 0.01) + (y * y) / (ry * ry + 0.01) <= 1.08) P(g, cx + x, cy + y, c);
  }
  function TRI(g, cx, top, h, halfW, c) {
    for (let j = 0; j < h; j++) { const hw = Math.round((j + 1) * halfW / h); HL(g, cx - hw, cx + hw, top + j, c); }
  }
  function TRI_DOWN(g, cx, top, h, halfW, c) {
    for (let j = 0; j < h; j++) { const hw = Math.round((h - j) * halfW / h); HL(g, cx - hw, cx + hw, top + j, c); }
  }
  function outline(g, c) {
    const src = g.slice();
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (src[y * W + x] !== null) continue;
      let hit = false;
      for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + d[0], ny = y + d[1];
        if (nx < 0 || nx >= W || ny < 0 || ny >= H) continue;
        if (src[ny * W + nx] !== null) { hit = true; break; }
      }
      if (hit) g[y * W + x] = c;
    }
  }
  function serialize(g, sky) {
    const by = new Map();
    for (let y = 0; y < H; y++) {
      let x = 0;
      while (x < W) {
        const c = g[y * W + x];
        if (c === null || c === sky) { x++; continue; }
        let x2 = x; while (x2 + 1 < W && g[y * W + x2 + 1] === c) x2++;
        if (!by.has(c)) by.set(c, []);
        by.get(c).push("M" + x + " " + y + "h" + (x2 - x + 1) + "v1h-" + (x2 - x + 1) + "Z");
        x = x2 + 1;
      }
    }
    let out = "";
    for (const [c, ds] of by) out += '<path fill="' + c + '" d="' + ds.join("") + '"/>';
    return out;
  }

  // ---- skies -----------------------------------------------------------------
  const SKY = {
    day:       { bg: "#dff4f4", cloud: "#f8ffff", sun: "#ffc65b", glow: "#fff0b8" },
    night:     { bg: "#1c2c42", star: "#fff0aa", dim: "#608a9c", moon: "#fff0aa" },
    spaceDay:  { bg: "#cfe3f6", cloud: "#eef6ff", sun: "#ffe08a", glow: "#fff4c8", star: "#9fb8d8" },
    spaceNight:{ bg: "#0d1226", star: "#fff0aa", dim: "#5b6a9a" },
    seaDay:    { bg: "#c9ecf2", cloud: "#effcff", sun: "#ffd36a", glow: "#fff0b8" },
    seaNight:  { bg: "#0f2740", star: "#bfe6ff", dim: "#4f7a9a" },
    duskDay:   { bg: "#e6e2f4", cloud: "#f6f3ff", sun: "#ffb86b", glow: "#ffe2b0" },
    duskNight: { bg: "#1a1433", star: "#fff0aa", dim: "#6a5f9a" },
    warmDay:   { bg: "#e3f1ee", cloud: "#f8ffff", sun: "#ffc65b", glow: "#fff0b8" },
    warmNight: { bg: "#1d2940", star: "#fff0aa", dim: "#608a9c", moon: "#fff0aa" },
  };
  // 左侧 x=0..76 只放少量暗淡星点，避免干扰标题与等级条
  const LEFT_STARS = [[9,4],[27,9],[44,3],[61,12],[17,17],[52,20],[70,6]];
  const STARS = [[80,4],[86,12],[91,2],[97,8],[103,16],[108,5],[114,11],[121,3],[127,14],[133,7],[139,2],[145,10],[150,5],[156,15],[162,3],[168,9],[174,2],[181,6],[187,13],[193,3],[199,8],[205,2],[212,11],[218,4],[224,8],[227,15],[83,20],[101,22],[119,21],[137,19],[171,20],[209,19],[225,21],[95,26],[160,25],[200,26]];
  const SPARK = [[88,6],[112,9],[140,5],[176,11],[206,6],[222,12]];

  // 多段大气渐变天空 + 日月柔光晕（id 按底色区分，重复定义内容一致，多个 SVG 同页也安全）
  function skyGradientDefs(s, night) {
    const id = "ttsky" + (night ? "N" : "D") + s.bg.slice(1);
    const top = shade(s.bg, night ? -0.28 : -0.07);
    const mid = s.bg;
    const hor = shade(s.bg, night ? 0.07 : 0.2);
    const glow = night ? (s.moon || "#fff0aa") : (s.glow || "#fff0b8");
    return '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1">'
      + '<stop offset="0" stop-color="' + top + '"/><stop offset=".55" stop-color="' + mid + '"/><stop offset="1" stop-color="' + hor + '"/></linearGradient>'
      + '<radialGradient id="' + id + 'g" cx=".5" cy=".5" r=".5">'
      + '<stop offset="0" stop-color="' + glow + '" stop-opacity="' + (night ? ".34" : ".75") + '"/>'
      + '<stop offset=".45" stop-color="' + glow + '" stop-opacity="' + (night ? ".14" : ".32") + '"/>'
      + '<stop offset="1" stop-color="' + glow + '" stop-opacity="0"/></radialGradient></defs>'
      + '<rect width="230" height="54" fill="url(#' + id + ')"/>'
      + '<circle cx="111" cy="11" r="' + (night ? "13" : "15") + '" fill="url(#' + id + 'g)"/>';
  }
  function skyDay(s, o = {}) {
    let out = skyGradientDefs(s, false);
    if (!o.nocloud) {
      out += '<path fill="' + s.cloud + '" d="M72 20h5v-2h3v-2h7v-3h3v-2h7v2h3v3h3v2h5v2H72ZM141 11h5V9h3V7h7v2h3v1h5v2h-23ZM198 14h7v-3h5V8h7v2h3v2h8v4h-30Z"/>';
      out += '<path fill="' + s.cloud + '" opacity=".78" d="M66 22h15v1h-15ZM126 7h9v1h-9ZM115 16h13v1h-13ZM12 13h5v-1h6v1h4v1H12Z"/>';
    }
    if (s.star) for (const [x, y] of STARS.slice(0, 16)) out += '<path fill="' + s.star + '" d="M' + x + ' ' + y + 'h1v1h-1Z"/>';
    if (o.sun !== false) {
      out += '<path fill="' + s.glow + '" d="M107 4h7v1h2v2h2v2h1v6h-1v2h-2v2h-2v1h-7v-1h-2v-2h-2v-2h-1V9h1V7h2V5h2Z"/>';
      out += '<path fill="' + s.sun + '" d="M108 6h5v1h2v2h1v6h-1v2h-2v1h-5v-1h-2v-2h-1V9h1V7h2Z"/>';
    }
    return out;
  }
  function skyNight(s, o = {}) {
    let out = skyGradientDefs(s, true);
    STARS.forEach(([x, y], i) => { out += '<path fill="' + (i % 3 === 1 ? s.dim : s.star) + '" d="M' + x + ' ' + y + 'h1v1h-1Z"/>'; });
    LEFT_STARS.forEach(([x, y]) => { out += '<path fill="' + s.dim + '" d="M' + x + ' ' + y + 'h1v1h-1Z"/>'; });
    SPARK.forEach(([x, y]) => { out += '<path fill="' + s.star + '" d="M' + (x - 1) + ' ' + y + 'h3v1h-3ZM' + x + ' ' + (y - 1) + 'h1v3h-1Z"/>'; });
    if (o.moon !== false && s.moon) {
      out += '<path fill="' + s.moon + '" d="M108 5h5v1h-3v2h-2v5h2v2h3v1h4v-2h1v2h-2v2h-2v1h-6v-1h-2v-2h-2v-2h-1V9h2V7h2V6h1Z"/>';
    }
    return out;
  }

  // ---- shared props (Moganshan-grade 2px pixel texture) --------------------
  function ground(g, top, body, edge) {
    R(g, 0, GY, W, 1, top);
    R(g, 0, GY + 1, W, H - GY - 1, body);
    if (edge) {
      for (let x = 2; x < W; x += 6) P(g, x + (x % 3), GY + 2 + (x % 2), edge);
      for (let x = 5; x < W; x += 11) HL(g, x, x + 2, GY + 5, edge);
    }
  }
  function grassTufts(g, c, xs) { for (const x of xs) { P(g, x, GY - 1, c); P(g, x + 1, GY - 2, c); P(g, x + 2, GY - 1, c); } }
  function pine(g, x, base, h, leaf, dark, trunk) {
    for (let j = 0; j < h; j++) {
      const tier = j % 4;
      const hw = Math.min(Math.floor(j * 0.42) + (tier === 3 ? 1 : tier === 0 && j > 3 ? -1 : 0), 7);
      const col = tier === 3 ? dark : leaf;
      HL(g, x - Math.max(0, hw), x + Math.max(0, hw), base - h + j, col);
      if (hw >= 2 && tier === 1) P(g, x - hw + 1, base - h + j, dark);
    }
    R(g, x, base, 1, 2, trunk);
  }
  function roundTree(g, x, base, r, leaf, dark, trunk) {
    R(g, x, base - r, 2, r + 2, trunk);
    CIRC(g, x, base - r - r + 1, r, dark);
    CIRC(g, x - 1, base - r - r, Math.max(2, r - 1), leaf);
    if (r >= 4) HL(g, x - r + 2, x, base - 2 * r - r + 3, leaf);
  }
  function bamboo(g, x, top, stalk, leaf, node) {
    for (let y = top; y < GY + 1; y++) { P(g, x, y, stalk); if ((y - top) % 5 === 4) P(g, x + 1, y, node); }
    for (let k = 0; k < 3; k++) { const y = top + 1 + k * 4; HL(g, x - 3, x - 1, y + (k % 2), leaf); HL(g, x + 1, x + 3, y + 1 - (k % 2), leaf); }
  }
  function lamp(g, x, pole, lit, glow) {
    VL(g, x, 20, GY, pole); R(g, x - 1, GY, 3, 1, pole);
    R(g, x - 2, 16, 5, 4, lit); P(g, x, 15, pole); HL(g, x - 3, x + 3, 15, pole);
    if (glow) { P(g, x - 4, 18, glow); P(g, x + 4, 18, glow); P(g, x, 21, glow); }
  }
  function window_(g, x, y, w, h, frame, glass) { R(g, x, y, w, h, frame); R(g, x + 1, y + 1, w - 2, h - 2, glass); if (w >= 4) VL(g, x + (w >> 1), y + 1, y + h - 2, frame); }
  function archDoor(g, x, y, w, h, frame, fill) {
    R(g, x, y + 1, w, h - 1, frame); HL(g, x + 1, x + w - 2, y, frame);
    R(g, x + 1, y + 2, w - 2, h - 2, fill); HL(g, x + 2, x + w - 3, y + 1, fill);
  }
  function flower(g, x, y, petal, core) { P(g, x - 1, y, petal); P(g, x + 1, y, petal); P(g, x, y - 1, petal); P(g, x, y + 1, petal); P(g, x, y, core); }

  // ---- T1 --------------------------------------------------------------------
  const HOUSES = {};
  HOUSES.street = {
    sky: "warm",
    draw(g, n) {
      const p = n ? { road: "#2b3446", roadTop: "#46536b", line: "#8a93a8", lamp: "#5a4a3a", lit: "#ffd36b", glow: "#8a7444",
        paper: "#a9a69a", paper2: "#8c8a80", box: "#6b4a33", box2: "#8a6242", cup: "#c9c3b4", steam: "#9fb0c4", bin: "#3f5a52", sign: "#3b6a8c" }
        : { road: "#8f98a3", roadTop: "#b9c0c8", line: "#f4f1e6", lamp: "#3f3a36", lit: "#ffe39a", glow: null,
        paper: "#f2efe4", paper2: "#d6d1c2", box: "#a8744a", box2: "#c48f5e", cup: "#fbfaf5", steam: "#ffffff", bin: "#5f8a78", sign: "#4f8fc0" };
      ground(g, p.roadTop, p.road, null);
      for (let x = 8; x < W; x += 9) HL(g, x, x + 4, 50, p.line);
      lamp(g, 90, p.lamp, p.lit, p.glow);
      if (n) { R(g, 85, 21, 11, 1, p.glow); }
      // newspapers spread on the road
      R(g, 150, 44, 44, 3, p.paper); HL(g, 152, 160, 45, p.paper2); HL(g, 164, 176, 45, p.paper2); HL(g, 180, 190, 45, p.paper2);
      R(g, 146, 45, 6, 2, p.paper2);
      // cardboard box shelter
      R(g, 162, 30, 30, 15, p.box2); R(g, 164, 33, 26, 12, p.box);
      LN(g, 162, 30, 156, 25, p.box2); LN(g, 191, 30, 198, 25, p.box2);
      R(g, 172, 37, 9, 8, n ? "#ffcf70" : "#3b2a20");
      VL(g, 177, 30, 45, p.box2);
      // coffee cup
      R(g, 200, 41, 5, 5, p.cup); P(g, 205, 42, p.cup); P(g, 205, 44, p.cup);
      P(g, 201, 39, p.steam); P(g, 203, 37, p.steam); P(g, 202, 35, p.steam);
      // bin + sign
      R(g, 216, 38, 8, 8, p.bin); HL(g, 215, 224, 37, p.bin);
      VL(g, 124, 32, GY, p.lamp); R(g, 118, 27, 13, 5, p.sign);
    },
  };

  // ---- T2 --------------------------------------------------------------------
  HOUSES.wall_corner = {
    sky: "warm",
    draw(g, n) {
      const p = n ? { g1: "#2c4a44", g2: "#223a38", brick: "#7a4338", brick2: "#5e332c", mortar: "#4a2a26", plank: "#6e5238", plank2: "#523c28",
        cup: "#cfd6d0", steam: "#9fb0c4", fire: "#ff9a3c", fire2: "#ffd36b", stone: "#4a5566" }
        : { g1: "#b7d989", g2: "#8fbf6a", brick: "#c0604a", brick2: "#9c4838", mortar: "#e2b9a4", plank: "#b98a55", plank2: "#8c643c",
        cup: "#fbfaf5", steam: "#ffffff", fire: "#f08a3c", fire2: "#ffd36b", stone: "#9aa3a8" };
      ground(g, p.g1, p.g2, p.g1);
      grassTufts(g, p.g1, [80, 100, 214]);
      // leaning plank roof from tall brick wall down to the right
      for (let i = 0; i < 40; i++) { const y = 18 + Math.floor(i * 0.42); R(g, 158 + i, y, 1, 3, i % 4 === 0 ? p.plank2 : p.plank); }
      // brick wall (tall, left) with broken top
      R(g, 150, 14, 12, 32, p.brick);
      R(g, 150, 14, 4, 2, p.g2 === p.g2 ? null : null);
      g; P(g, 156, 14, null); P(g, 157, 14, null); P(g, 158, 14, null); P(g, 159, 14, null); P(g, 158, 15, null); P(g, 159, 15, null);
      for (let y = 17; y < 46; y += 3) { HL(g, 150, 161, y, p.mortar); for (let x = 150 + ((y / 3) % 2) * 3; x < 161; x += 6) P(g, x, y + 1, p.mortar), P(g, x, y + 2, p.mortar); }
      // low brick wall right
      R(g, 196, 32, 10, 14, p.brick);
      for (let y = 34; y < 46; y += 3) HL(g, 196, 205, y, p.mortar);
      // support posts
      VL(g, 194, 35, 46, p.plank2);
      // warm corner: small fire / hot water
      R(g, 170, 40, 8, 5, p.stone); R(g, 172, 38, 4, 3, p.fire); P(g, 173, 37, p.fire2); P(g, 174, 36, p.fire);
      R(g, 182, 41, 5, 5, p.cup); P(g, 187, 42, p.cup); P(g, 187, 44, p.cup);
      P(g, 183, 39, p.steam); P(g, 185, 37, p.steam);
      if (n) R(g, 166, 36, 18, 1, null);
    },
  };

  HOUSES.pot = {
    sky: "day",
    draw(g, n) {
      const p = n ? { g1: "#2c4a44", g2: "#223a38", pot: "#8a4a34", pot2: "#a85e40", rim: "#b86a48", hole: "#1a1420", holeLit: "#ffc766",
        mush: "#b8504a", mush2: "#e8dcc8", leaf: "#3f7a55", sprout: "#6aa860" }
        : { g1: "#b7d989", g2: "#8fbf6a", pot: "#c86a45", pot2: "#e08a5c", rim: "#ef9c6a", hole: "#3a2418", holeLit: "#5a3a26",
        mush: "#e0584a", mush2: "#fff4e0", leaf: "#5fae6c", sprout: "#8fd070" };
      ground(g, p.g1, p.g2, p.g1);
      grassTufts(g, p.g1, [80, 96, 222]);
      // terracotta pot lying on its side: big round body, rim on the right
      CIRC(g, 176, 31, 15, p.pot);
      ELL(g, 172, 27, 9, 7, p.pot2);
      R(g, 188, 17, 5, 29, p.rim); R(g, 192, 19, 2, 25, p.pot);
      // arched opening
      R(g, 168, 33, 14, 13, p.hole); CIRC(g, 175, 33, 7, p.hole);
      if (n) { R(g, 170, 36, 10, 10, p.holeLit); CIRC(g, 175, 35, 5, p.holeLit); }
      // sprout on top
      VL(g, 176, 12, 16, p.sprout); ELL(g, 173, 12, 3, 1, p.sprout); ELL(g, 179, 11, 3, 1, p.leaf);
      // mushrooms
      for (const [x, s] of [[140, 1], [210, 1], [218, 0]]) {
        R(g, x, 42 - s, 2, 4 + s, p.mush2); ELL(g, x, 41 - s, 3 + s, 2 + s, p.mush); P(g, x - 1, 40 - s, p.mush2); P(g, x + 1, 41 - s, p.mush2);
      }
    },
  };

  HOUSES.hay_pile = {
    sky: "day",
    draw(g, n) {
      const p = n ? { g1: "#3a4632", g2: "#2c3628", hay: "#9a7a3a", hay2: "#b8964a", hay3: "#7a5e2c", hole: "#1c160e", lit: "#ffc766",
        fence: "#6a5238", stalk: "#8a7a3a" }
        : { g1: "#d8cf78", g2: "#bfb45e", hay: "#e2b84e", hay2: "#f2d26a", hay3: "#c89a3a", hole: "#4a3418", lit: "#6a4a22",
        fence: "#9a7448", stalk: "#e8d27a" };
      ground(g, p.g1, p.g2, p.stalk);
      // haystack dome
      for (let y = 14; y <= 46; y++) { const t = (y - 14) / 32; const hw = Math.round(8 + 26 * Math.sqrt(t)); HL(g, 178 - hw, 178 + hw, y, p.hay); }
      for (let y = 18; y <= 44; y += 4) for (let x = 150; x < 208; x += 5) if (g[y * W + x] === p.hay) HL(g, x, x + 2, y, (x + y) % 3 ? p.hay2 : p.hay3);
      // hole entrance
      R(g, 171, 35, 14, 11, p.hole); CIRC(g, 178, 35, 7, p.hole);
      if (n) { R(g, 173, 38, 10, 8, p.lit); CIRC(g, 178, 37, 5, p.lit); }
      // fence
      for (const x of [128, 136, 144]) VL(g, x, 36, 46, p.fence);
      HL(g, 126, 146, 38, p.fence); HL(g, 126, 146, 42, p.fence);
      for (const x of [214, 222]) VL(g, x, 38, 46, p.fence);
      HL(g, 212, 226, 40, p.fence);
    },
  };

  HOUSES.moss_rocks = {
    sky: "day",
    draw(g, n) {
      const p = n ? { water: "#1f4258", water2: "#2f5c72", rock: "#4d5a62", rock2: "#66757c", moss: "#3f6e48", moss2: "#558a55",
        hole: "#0e1418", fly: "#e8f08a", reed: "#4a6a48" }
        : { water: "#7fc6d8", water2: "#a6dcea", rock: "#8a969c", rock2: "#aab4b8", moss: "#5f9a55", moss2: "#7fbb66",
        hole: "#2a2e30", fly: "#f4f08a", reed: "#6f9a55" };
      ground(g, p.water2, p.water, null);
      for (let x = 3; x < W; x += 11) HL(g, x, x + 4, 50, p.water2);
      const rocks = [[160, 38, 10], [176, 33, 12], [194, 38, 10], [168, 24, 8], [186, 23, 8], [177, 15, 6], [150, 42, 5], [206, 42, 5]];
      for (const [x, y, r] of rocks) { CIRC(g, x, y, r, p.rock); CIRC(g, x - 2, y - 2, Math.max(1, r - 4), p.rock2); ELL(g, x, y - r + 1, r - 2, 2, p.moss); }
      R(g, 171, 36, 13, 10, p.hole); CIRC(g, 177, 36, 6, p.hole);
      if (n) { for (const [x, y] of [[140, 30], [146, 24], [210, 28], [216, 34], [136, 38], [204, 20]]) { P(g, x, y, p.fly); P(g, x + 1, y, p.fly); } }
      for (const x of [124, 128, 132]) { VL(g, x, 36 + (x % 3), 48, p.reed); P(g, x, 35 + (x % 3), p.moss2); }
    },
  };

  HOUSES.giant_mushroom = {
    sky: "day",
    draw(g, n) {
      const p = n ? { g1: "#24403a", g2: "#1b322e", stem: "#b8ad96", stem2: "#948a76", cap: "#a83c3a", cap2: "#c8544e", dot: "#e8dcc8",
        door: "#3a2618", lit: "#ffc766", pine: "#1f4438", pine2: "#18362c", trunk: "#3a2a22", small: "#b8504a" }
        : { g1: "#9fd07a", g2: "#7fb862", stem: "#f3ead2", stem2: "#d8ccb0", cap: "#e0483e", cap2: "#f0645a", dot: "#fff6e4",
        door: "#5a3a22", lit: "#7a5230", pine: "#3f7f5a", pine2: "#2f6646", trunk: "#6a4a32", small: "#e0584a" };
      ground(g, p.g1, p.g2, p.g1);
      pine(g, 124, GY - 2, 26, p.pine, p.pine2, p.trunk);
      pine(g, 218, GY - 2, 30, p.pine, p.pine2, p.trunk);
      // stem
      R(g, 168, 26, 20, 20, p.stem); R(g, 168, 26, 4, 20, p.stem2);
      ELL(g, 178, 46, 13, 2, p.stem);
      archDoor(g, 174, 35, 8, 11, p.stem2, n ? p.lit : p.door);
      window_(g, 169, 29, 4, 4, p.stem2, n ? p.lit : "#9fd0e0");
      // giant cap
      for (let y = 8; y <= 27; y++) { const t = (y - 8) / 19; const hw = Math.round(30 * Math.sqrt(1 - (1 - t) * (1 - t)) ); HL(g, 178 - hw, 178 + hw, y, y > 24 ? p.cap : p.cap2); }
      HL(g, 150, 206, 27, p.cap);
      for (const [x, y, r] of [[166, 15, 2], [180, 12, 2], [190, 18, 2], [160, 21, 2], [196, 23, 1], [174, 21, 1]]) CIRC(g, x, y, r, p.dot);
      // small mushroom
      R(g, 140, 42, 2, 4, p.stem); ELL(g, 141, 41, 4, 2, p.small);
    },
  };

  // ---- T3 --------------------------------------------------------------------
  HOUSES.bamboo_basket = {
    sky: "day",
    draw(g, n) {
      const p = n ? { g1: "#2a4438", g2: "#20362c", bask: "#8a7440", bask2: "#a88e50", weave: "#6a5830", lid: "#9a824a",
        door: "#1e1810", lit: "#ffc766", stalk: "#3f6e48", leaf: "#4f8a52", knot: "#b8403a", pot: "#4a4a52" }
        : { g1: "#b7d989", g2: "#8fbf6a", bask: "#d2b46a", bask2: "#e6cc86", weave: "#a88a48", lid: "#dcc07a",
        door: "#4a3418", lit: "#6a4a22", stalk: "#5f9e55", leaf: "#7fbb66", knot: "#d8483e", pot: "#6a6a72" };
      ground(g, p.g1, p.g2, p.g1);
      bamboo(g, 120, 8, p.stalk, p.leaf, p.weave);
      bamboo(g, 128, 14, p.stalk, p.leaf, p.weave);
      bamboo(g, 216, 10, p.stalk, p.leaf, p.weave);
      // upturned woven basket dome
      for (let y = 16; y <= 46; y++) { const t = (y - 16) / 30; const hw = Math.round(24 * (0.55 + 0.45 * t)); HL(g, 176 - hw, 176 + hw, y, p.bask); }
      R(g, 160, 14, 33, 3, p.lid);
      for (let y = 19; y < 46; y += 3) HL(g, 152, 200, y, p.weave);
      for (let x = 154; x < 200; x += 4) for (let y = 20; y < 46; y += 6) P(g, x + ((y / 3) % 2) * 2, y, p.bask2);
      archDoor(g, 171, 33, 10, 13, p.weave, n ? p.lit : p.door);
      // chinese knot
      R(g, 175, 20, 3, 3, p.knot); VL(g, 176, 23, 27, p.knot);
      // tea pot
      R(g, 204, 41, 6, 5, p.pot); P(g, 210, 42, p.pot); P(g, 207, 40, p.pot);
    },
  };

  HOUSES.cardboard = {
    sky: "day",
    draw(g, n) {
      const p = n ? { g1: "#3a3e46", g2: "#2c3038", box: "#8a6844", box2: "#a07c52", edge: "#6a4e30", tape: "#b09a70",
        door: "#1c1610", lit: "#ffc766", flap: "#946f48", marker: "#5a7aa0" }
        : { g1: "#c9c2b0", g2: "#b0a890", box: "#c89a62", box2: "#dcae74", edge: "#a87c48", tape: "#e8d2a0",
        door: "#4a3418", lit: "#6a4a22", flap: "#d2a46a", marker: "#3f6fa8" };
      ground(g, p.g1, p.g2, null);
      // two taped boxes
      R(g, 148, 24, 30, 22, p.box); R(g, 178, 20, 32, 26, p.box2);
      // open flaps
      LN(g, 148, 24, 142, 17, p.flap); LN(g, 149, 24, 143, 17, p.flap); LN(g, 177, 24, 176, 16, p.flap);
      LN(g, 178, 20, 172, 12, p.flap); LN(g, 209, 20, 216, 13, p.flap); LN(g, 209, 21, 216, 14, p.flap);
      // tape strips
      VL(g, 162, 24, 45, p.tape); VL(g, 163, 24, 45, p.tape);
      HL(g, 178, 209, 30, p.tape); HL(g, 178, 209, 31, p.tape);
      VL(g, 178, 20, 45, p.edge);
      // doodle on side
      R(g, 152, 28, 7, 5, p.marker); P(g, 154, 30, p.box);
      archDoor(g, 186, 32, 12, 14, p.edge, n ? p.lit : p.door);
      window_(g, 196, 35, 8, 6, p.edge, n ? p.lit : "#bfe0ea");
    },
  };

  HOUSES.wood_crate = {
    sky: "day",
    draw(g, n) {
      const p = n ? { g1: "#34383e", g2: "#282c32", wood: "#7a5a3a", wood2: "#8e6a46", plank: "#5e442a", iron: "#6a7078",
        door: "#1c1610", lit: "#ffc766", lamp: "#ffd36b", peg: "#4a4e56", barrel: "#5a6a78" }
        : { g1: "#c2b8a4", g2: "#a89e8a", wood: "#b98a55", wood2: "#cb9c64", plank: "#8c643c", iron: "#8a9098",
        door: "#4a3418", lit: "#6a4a22", lamp: "#ffe39a", peg: "#6a6e76", barrel: "#7a8a98" };
      ground(g, p.g1, p.g2, null);
      R(g, 150, 20, 56, 26, p.wood);
      for (let y = 24; y < 46; y += 5) HL(g, 150, 205, y, p.plank);
      // frame + iron corner brackets
      R(g, 150, 20, 56, 2, p.wood2); VL(g, 150, 20, 45, p.plank); VL(g, 205, 20, 45, p.plank);
      for (const [x, y] of [[150, 20], [202, 20], [150, 42], [202, 42]]) { R(g, x, y, 4, 4, p.iron); }
      LN(g, 153, 23, 202, 42, p.plank);
      archDoor(g, 160, 32, 10, 14, p.plank, n ? p.lit : p.door);
      window_(g, 186, 30, 10, 8, p.plank, n ? p.lit : "#b9d8e4");
      // work lamp
      VL(g, 214, 26, 46, p.iron); LN(g, 214, 26, 208, 24, p.iron); R(g, 205, 24, 4, 3, n ? p.lamp : p.iron);
      if (n) R(g, 204, 27, 6, 1, "#8a7444");
      // pegboard + barrel
      R(g, 124, 28, 16, 12, p.peg); for (let y = 30; y < 39; y += 3) for (let x = 126; x < 139; x += 3) P(g, x, y, p.g2);
      R(g, 216, 38, 8, 8, p.barrel);
    },
  };

  HOUSES.canvas_tent = {
    sky: "day",
    draw(g, n) {
      const p = n ? { g1: "#2a4438", g2: "#20362c", cv: "#a89a78", cv2: "#8c8062", stripe: "#8a4a40", door: "#1c1810", lit: "#ffc766",
        pole: "#6a5238", pine: "#1f4438", pine2: "#18362c", trunk: "#3a2a22", bulb: "#ffe08a", rope: "#7a7060", fire: "#ff9a3c" }
        : { g1: "#a9d27e", g2: "#86b864", cv: "#f1e8cf", cv2: "#d8ccaa", stripe: "#d8604e", door: "#3a2c1c", lit: "#5a4428",
        pole: "#8c6a42", pine: "#3f7f5a", pine2: "#2f6646", trunk: "#6a4a32", bulb: "#fff0b0", rope: "#9a8c70", fire: "#f08a3c" };
      ground(g, p.g1, p.g2, p.g1);
      pine(g, 120, GY - 2, 28, p.pine, p.pine2, p.trunk);
      pine(g, 220, GY - 2, 24, p.pine, p.pine2, p.trunk);
      // side awnings
      for (let i = 0; i < 16; i++) { const y = 28 + Math.floor(i * 0.5); VL(g, 146 + i, y, y + 2, i % 5 < 2 ? p.stripe : p.cv); VL(g, 210 - i, y, y + 2, i % 5 < 2 ? p.stripe : p.cv); }
      VL(g, 148, 36, 46, p.pole); VL(g, 208, 36, 46, p.pole);
      // main A tent
      for (let y = 10; y <= 46; y++) { const hw = Math.round((y - 10) * 0.72) + 1; HL(g, 178 - hw, 178 + hw, y, p.cv); }
      for (let y = 14; y <= 46; y += 6) { const hw = Math.round((y - 10) * 0.72); for (let x = 178 - hw; x <= 178 + hw; x++) if ((x + y) % 9 < 2) P(g, x, y, p.stripe); }
      for (let y = 26; y <= 46; y++) { const hw = Math.round((y - 26) * 0.45) + 1; HL(g, 178 - hw, 178 + hw, y, n ? p.lit : p.door); }
      LN(g, 178, 10, 178, 25, p.cv2);
      VL(g, 178, 4, 10, p.pole); P(g, 179, 5, p.stripe); P(g, 180, 5, p.stripe);
      LN(g, 178, 10, 140, 44, p.rope); LN(g, 178, 10, 214, 44, p.rope);
      // string lights
      for (let x = 150; x <= 208; x++) { const y = 20 + Math.round(Math.sin((x - 150) / 58 * Math.PI) * 4) - Math.round((x - 150) / 20); if (x % 5 === 0) P(g, x, y + 1, p.bulb); else P(g, x, y, p.rope); }
      // campfire
      R(g, 132, 44, 6, 2, p.pole); P(g, 134, 42, p.fire); P(g, 135, 41, p.fire); P(g, 134, 43, "#ffd36b");
    },
  };

  HOUSES.vintage_van = {
    sky: "day",
    draw(g, n) {
      const p = n ? { g1: "#34383e", g2: "#282c32", body: "#5e9a8a", body2: "#4a7e72", white: "#c8ccc4", win: "#2a3a4a", lit: "#ffc766",
        tire: "#15171c", hub: "#8a9098", chrome: "#9aa0a6", tree: "#2a4a3a", trunk: "#3a2a22", head: "#fff0b0" }
        : { g1: "#b9c0b0", g2: "#9ea696", body: "#8fd0be", body2: "#6fb8a4", white: "#fbfaf2", win: "#a9d8ea", lit: "#c8ecf6",
        tire: "#2a2c32", hub: "#c0c4c8", chrome: "#d8dce0", tree: "#5f9e55", trunk: "#6a4a32", head: "#fff6c8" };
      ground(g, p.g1, p.g2, null);
      roundTree(g, 122, GY, 6, p.tree, p.tree, p.trunk);
      // van body with rounded front (right)
      R(g, 146, 18, 58, 24, p.body);
      R(g, 200, 20, 6, 22, p.body); R(g, 204, 24, 3, 18, p.body2);
      R(g, 146, 18, 58, 8, p.white);
      R(g, 146, 29, 60, 2, p.body2);
      R(g, 144, 40, 63, 2, p.chrome);
      // windows
      window_(g, 150, 21, 10, 7, p.body2, n ? p.lit : p.win);
      window_(g, 163, 21, 10, 7, p.body2, n ? p.lit : p.win);
      window_(g, 192, 21, 10, 8, p.body2, n ? p.lit : p.win);
      // side door with curtain
      R(g, 176, 24, 13, 17, p.body2); R(g, 177, 25, 11, 6, n ? p.lit : p.win); VL(g, 182, 25, 30, p.white);
      // headlight
      R(g, 204, 33, 3, 3, n ? p.head : p.chrome);
      if (n) HL(g, 207, 214, 34, "#8a8454");
      // wheels
      for (const x of [158, 194]) { CIRC(g, x, 42, 5, p.tire); CIRC(g, x, 42, 2, p.hub); }
      // roof rack + surfboard
      HL(g, 150, 186, 16, p.chrome); R(g, 152, 13, 32, 3, p.white); P(g, 184, 14, "#e0684a");
    },
  };

  // ---- T4 --------------------------------------------------------------------
  HOUSES.bamboo_pavilion = {
    sky: "day",
    draw(g, n) {
      const p = n ? { water: "#1f4258", water2: "#2f5c72", stalk: "#3a6644", leaf: "#4a7e4c", wood: "#6e4a30", wood2: "#8a5e3c",
        roof: "#2f4a44", roof2: "#3e5e54", wall: "#b8ad92", lit: "#ffc766", dark: "#1c1810", lantern: "#d8503e", stone: "#5a6470" }
        : { water: "#86cad8", water2: "#aee0ea", stalk: "#5f9e55", leaf: "#7fbb66", wood: "#9a6840", wood2: "#b8804e",
        roof: "#4f7466", roof2: "#648c7a", wall: "#f2ead4", lit: "#bfe0ea", dark: "#4a3418", lantern: "#e85a44", stone: "#a8b0b4" };
      ground(g, p.water2, p.water, null);
      for (let x = 8; x < W; x += 12) HL(g, x, x + 5, 50, p.water2);
      for (const [x, t] of [[112, 4], [120, 10], [128, 6], [214, 5], [222, 12]]) bamboo(g, x, t, p.stalk, p.leaf, p.wood);
      // pavilion deck on stilts
      R(g, 146, 40, 60, 3, p.wood); for (const x of [150, 170, 190, 202]) VL(g, x, 43, 48, p.wood);
      // walls & pillars
      R(g, 150, 24, 52, 16, p.wall);
      for (const x of [150, 166, 186, 200]) VL(g, x, 23, 40, p.wood);
      // lattice windows
      for (const x of [153, 189]) { R(g, x, 27, 11, 10, p.wood2); for (let y = 29; y < 36; y += 2) HL(g, x + 1, x + 9, y, n ? p.lit : p.wall); for (let xx = x + 3; xx < x + 10; xx += 3) VL(g, xx, 28, 35, p.wood2); if (n) R(g, x + 1, 28, 9, 8, p.lit), [29,31,33,35].forEach(y=>HL(g,x+1,x+9,y,p.wood2)); }
      archDoor(g, 171, 28, 10, 12, p.wood, n ? p.lit : p.dark);
      // upturned curved roof
      for (let y = 12; y <= 23; y++) { const t = (y - 12) / 11; const hw = Math.round(14 + 18 * t * t); HL(g, 176 - hw, 176 + hw, y, y % 3 === 0 ? p.roof2 : p.roof); }
      HL(g, 142, 210, 23, p.roof2); P(g, 141, 22, p.roof2); P(g, 140, 21, p.roof2); P(g, 211, 22, p.roof2); P(g, 212, 21, p.roof2);
      HL(g, 170, 182, 11, p.roof2); P(g, 169, 10, p.roof2); P(g, 183, 10, p.roof2);
      // lanterns
      for (const x of [160, 192]) { VL(g, x, 24, 25, p.wood); R(g, x - 1, 26, 3, 4, n ? "#ff9a5a" : p.lantern); }
      for (const [x, y] of [[140, 44], [210, 45]]) CIRC(g, x, y, 2, p.stone);
    },
  };

  HOUSES.treehole = {
    sky: "day",
    draw(g, n) {
      const p = n ? { g1: "#24403a", g2: "#1b322e", bark: "#5a3e2a", bark2: "#74523a", leaf: "#27543a", leaf2: "#336a46",
        hole: "#1a120c", lit: "#ffc766", owl: "#a88a60", eye: "#ffe08a", mush: "#6ad0c0", win: "#8ec8e0" }
        : { g1: "#a9d27e", g2: "#86b864", bark: "#8a5e3c", bark2: "#a8744a", leaf: "#4f9a55", leaf2: "#6fbb66",
        hole: "#3a2414", lit: "#5a3a20", owl: "#c8a878", eye: "#2a2018", mush: "#8fe0d0", win: "#bfe6f4" };
      ground(g, p.g1, p.g2, p.g1);
      // canopy
      CIRC(g, 176, 14, 14, p.leaf); CIRC(g, 158, 18, 12, p.leaf2); CIRC(g, 196, 18, 12, p.leaf2); CIRC(g, 144, 22, 8, p.leaf); CIRC(g, 210, 22, 8, p.leaf);
      CIRC(g, 170, 10, 7, p.leaf2);
      // trunk
      R(g, 160, 20, 34, 26, p.bark);
      R(g, 154, 42, 46, 4, p.bark); R(g, 150, 44, 54, 2, p.bark2);
      for (const x of [163, 168, 188, 191]) VL(g, x, 22, 44, p.bark2);
      // roots
      LN(g, 156, 45, 146, 46, p.bark); LN(g, 198, 45, 208, 46, p.bark);
      // arched tree hole door
      archDoor(g, 172, 31, 11, 15, p.bark2, n ? p.lit : p.hole);
      // round windows
      CIRC(g, 165, 28, 3, p.bark2); CIRC(g, 165, 28, 2, n ? p.lit : p.win);
      CIRC(g, 189, 28, 3, p.bark2); CIRC(g, 189, 28, 2, n ? p.lit : p.win);
      // owl
      R(g, 196, 30, 5, 6, p.owl); P(g, 197, 32, p.eye); P(g, 199, 32, p.eye); P(g, 196, 29, p.owl); P(g, 200, 29, p.owl);
      HL(g, 194, 202, 36, p.bark2);
      // glowing mushrooms
      for (const [x, c] of [[140, p.mush], [214, p.mush]]) { R(g, x, 43, 1, 3, p.bark2); ELL(g, x, 42, 3, 2, c); }
      if (n) { P(g, 136, 36, p.mush); P(g, 218, 34, p.mush); P(g, 146, 30, "#ffe08a"); }
    },
  };

  HOUSES.sunflower_glasshouse = {
    sky: "day",
    draw(g, n) {
      const p = n ? { g1: "#2a4438", g2: "#20362c", frame: "#8a9490", glass: "#2c4a5a", lit: "#ffd98a", base: "#6a4a36",
        petal: "#c89a30", core: "#6a4520", stem: "#3f6e48", leaf: "#4f8a52" }
        : { g1: "#a9d27e", g2: "#86b864", frame: "#f4f6f0", glass: "#cdeefa", lit: "#e6f8ff", base: "#a8744a",
        petal: "#f6c83a", core: "#7a4e22", stem: "#5f9e55", leaf: "#7fbb66" };
      ground(g, p.g1, p.g2, p.g1);
      const gl = n ? p.lit : p.glass;
      // three spans
      for (const [cx, top, hw] of [[156, 22, 12], [180, 12, 14], [204, 22, 12]]) {
        for (let y = top; y <= 42; y++) { const t = Math.min(1, (y - top) / 8); const w = Math.round(hw * Math.sqrt(t)); HL(g, cx - w, cx + w, y, gl); }
        for (let y = top; y <= 42; y++) { const t = Math.min(1, (y - top) / 8); const w = Math.round(hw * Math.sqrt(t)); P(g, cx - w, y, p.frame); P(g, cx + w, y, p.frame); }
        VL(g, cx, top, 42, p.frame);
      }
      for (let y = 30; y <= 40; y += 5) HL(g, 144, 216, y, p.frame);
      R(g, 143, 42, 74, 4, p.base);
      archDoor(g, 176, 33, 9, 10, p.frame, n ? "#ffe9a8" : "#e8f8ff");
      // sunflowers
      for (const [x, y] of [[124, 36], [132, 32], [222, 34], [136, 40]]) {
        VL(g, x, y + 2, GY, p.stem); P(g, x + 1, y + 4, p.leaf);
        flower(g, x, y, p.petal, p.core); P(g, x - 2, y, p.petal); P(g, x + 2, y, p.petal);
      }
    },
  };

  HOUSES.windmill_mill = {
    sky: "day",
    draw(g, n) {
      const p = n ? { water: "#1f4258", water2: "#2f5c72", wall: "#a8a090", wall2: "#8a8478", roof: "#6a3a30", roof2: "#834a3c",
        wood: "#5a3e2a", sail: "#c8c0aa", lit: "#ffc766", dark: "#1c1610", reed: "#4a6a48", hill: "#2a4a40" }
        : { water: "#86cad8", water2: "#aee0ea", wall: "#efe6d2", wall2: "#d2c6ae", roof: "#a8503e", roof2: "#c4644c",
        wood: "#7a5436", sail: "#fbf6e6", lit: "#bfe0ea", dark: "#4a3418", reed: "#6f9a55", hill: "#8fc27a" };
      ground(g, p.water2, p.water, null);
      for (let x = 8; x < W; x += 12) HL(g, x, x + 5, 50, p.water2);
      ELL(g, 170, 47, 44, 3, p.hill);
      // mill house
      R(g, 146, 30, 30, 16, p.wall); for (let y = 33; y < 46; y += 4) HL(g, 146, 175, y, p.wall2);
      for (let y = 22; y <= 30; y++) { const hw = Math.round((y - 21) * 2.1); HL(g, 161 - hw, 161 + hw, y, p.roof); }
      HL(g, 144, 178, 30, p.roof2);
      archDoor(g, 156, 36, 8, 10, p.wood, n ? p.lit : p.dark);
      window_(g, 166, 34, 6, 6, p.wood, n ? p.lit : p.lit);
      // windmill tower (tapered)
      for (let y = 14; y <= 46; y++) { const hw = Math.round(6 + (y - 14) * 0.16); HL(g, 192 - hw, 192 + hw, y, p.wall); VL(g, 192 - hw, y, y, p.wall2); }
      for (let y = 8; y <= 14; y++) { const hw = Math.round((y - 7) * 1.3); HL(g, 192 - hw, 192 + hw, y, p.roof); }
      window_(g, 190, 24, 5, 5, p.wood, n ? p.lit : p.lit);
      archDoor(g, 189, 37, 7, 9, p.wood, n ? p.lit : p.dark);
      // sails
      const cx = 192, cy = 17;
      for (const [dx, dy] of [[1, -1], [1, 1], [-1, 1], [-1, -1]]) {
        LN(g, cx, cy, cx + dx * 12, cy + dy * 12, p.wood);
        for (let k = 4; k <= 12; k += 2) R(g, cx + dx * k + (dy > 0 ? 0 : -1) * (dx > 0 ? 0 : 1), cy + dy * k, 2, 2, p.sail);
      }
      CIRC(g, cx, cy, 1, p.wood);
      for (const x of [134, 138]) VL(g, x, 38, 47, p.reed);
    },
  };

  // ---- T5 --------------------------------------------------------------------
  function towerBlock(g, x, top, w, wall, wall2, winDay, lit, n, cols) {
    R(g, x, top, w, GY - top, wall); VL(g, x + w - 2, top, GY - 1, wall2);
    for (let y = top + 3; y < GY - 3; y += 5) for (let c = 0; c < cols; c++) {
      const wx = x + 2 + c * 4;
      const on = ((y * 7 + c * 3 + x) % 5) < 3;
      R(g, wx, y, 2, 3, n ? (on ? lit : winDay) : winDay);
    }
  }
  HOUSES.regent_intl = {
    sky: "dusk",
    draw(g, n) {
      const p = n ? { g1: "#232a3e", g2: "#1a2030", glass: "#2e4468", glass2: "#263858", frame: "#5a7090", lit: "#ffd98a", off: "#1c2840",
        neon: "#ff5ab8", neon2: "#4ad8ff", lotus: "#ff7ac8", lotus2: "#ffd0ee" }
        : { g1: "#b8c4cc", g2: "#9aa8b2", glass: "#8fb8dc", glass2: "#7aa6cc", frame: "#e6eef4", lit: "#cfe6f6", off: "#6f98be",
        neon: "#e0609a", neon2: "#3aa8d0", lotus: "#f08ab8", lotus2: "#ffd6ea" };
      ground(g, p.g1, p.g2, null);
      // skyline behind
      towerBlock(g, 112, 26, 14, p.glass2, p.glass2, p.off, p.lit, n, 3);
      towerBlock(g, 214, 22, 14, p.glass2, p.glass2, p.off, p.lit, n, 3);
      // main glass tower
      R(g, 140, 6, 40, 40, p.glass); R(g, 176, 6, 4, 40, p.glass2);
      R(g, 138, 4, 44, 2, p.frame);
      for (let x = 144; x < 176; x += 5) VL(g, x, 7, 45, p.frame);
      for (let y = 10; y < 45; y += 4) HL(g, 140, 179, y, n ? (((y / 4) | 0) % 2 ? p.lit : p.off) : p.glass2);
      // neon bands
      VL(g, 141, 8, 44, n ? p.neon : p.neon); VL(g, 178, 8, 44, n ? p.neon2 : p.neon2);
      // loft terrace on the right
      R(g, 182, 30, 26, 16, p.glass2); HL(g, 182, 207, 30, p.frame); for (let x = 184; x < 207; x += 3) VL(g, x, 27, 30, p.frame); HL(g, 183, 207, 27, p.frame);
      R(g, 186, 34, 8, 6, n ? p.lit : p.lit); R(g, 197, 34, 8, 6, n ? p.off : p.lit);
      // lotus light show (Grand Lotus)
      for (let k = -3; k <= 3; k++) { LN(g, 128, 45, 128 + k * 3, 38 + Math.abs(k), n ? p.lotus : p.lotus); }
      ELL(g, 128, 45, 8, 1, p.lotus2);
    },
  };

  HOUSES.heanju = {
    sky: "warm",
    draw(g, n) {
      const p = n ? { g1: "#2c3a36", g2: "#22302c", wall: "#8a7a6a", wall2: "#6e6054", roof: "#5a3a34", win: "#2a3040", lit: "#ffd98a",
        balc: "#5a6470", tree: "#2f5440", trunk: "#3a2a22", bulb: "#ffe08a", door: "#3a2a20" }
        : { g1: "#b9c8a8", g2: "#9fb08e", wall: "#e8d8c0", wall2: "#cdb99e", roof: "#9a5848", win: "#a9d0e4", lit: "#c6e4f0",
        balc: "#8a949c", tree: "#5f9e55", trunk: "#6a4a32", bulb: "#fff0b0", door: "#6a4a32" };
      ground(g, p.g1, p.g2, p.g1);
      roundTree(g, 120, GY, 7, p.tree, p.tree, p.trunk);
      roundTree(g, 218, GY, 6, p.tree, p.tree, p.trunk);
      // 6-floor walk-up apartment
      R(g, 142, 10, 60, 36, p.wall); R(g, 196, 10, 6, 36, p.wall2);
      for (let y = 4; y <= 10; y++) { const hw = Math.round((y - 3) * 4.6); HL(g, 172 - hw, 172 + hw, y, p.roof); }
      R(g, 184, 2, 4, 6, p.roof);
      for (let r = 0; r < 5; r++) {
        const y = 13 + r * 6;
        for (const x of [146, 156, 180, 190]) R(g, x, y, 5, 4, n ? (((x + r) % 3) ? p.lit : p.win) : p.win);
        // left balcony rail
        HL(g, 144, 164, y + 5, p.balc);
      }
      archDoor(g, 167, 37, 9, 9, p.wall2, n ? p.lit : p.door);
      // string lights across balcony
      for (let x = 144; x <= 164; x++) { const y = 20 + Math.round(Math.sin((x - 144) / 20 * Math.PI) * 2); P(g, x, x % 3 === 0 ? y + 1 : y, x % 3 === 0 ? p.bulb : p.balc); }
    },
  };

  HOUSES.xixi_beiyuan = {
    sky: "day",
    draw(g, n) {
      const p = n ? { water: "#1f4258", water2: "#2f5c72", wall: "#8a7256", wall2: "#6e5a44", slat: "#5a4836", glass: "#2a3e50", lit: "#ffd98a",
        reed: "#6a6a44", reedTop: "#9a8a5a", cedar: "#24443a", trunk: "#3a2a22", egret: "#d8dde0", roof: "#4a3c30" }
        : { water: "#86cad8", water2: "#aee0ea", wall: "#d8bc94", wall2: "#bfa27c", slat: "#9a7a54", glass: "#bfe2ee", lit: "#d8f0f8",
        reed: "#b8b46a", reedTop: "#e0d8a0", cedar: "#3f7a55", trunk: "#6a4a32", egret: "#ffffff", roof: "#7a6650" };
      ground(g, p.water2, p.water, null);
      for (let x = 8; x < W; x += 12) HL(g, x, x + 5, 50, p.water2);
      pine(g, 120, GY - 2, 30, p.cedar, p.cedar, p.trunk);
      pine(g, 216, GY - 2, 26, p.cedar, p.cedar, p.trunk);
      // low modern residence with big wetland bay window
      R(g, 142, 22, 62, 24, p.wall);
      R(g, 140, 19, 66, 3, p.roof);
      for (let x = 144; x < 160; x += 3) VL(g, x, 24, 44, p.slat);
      R(g, 162, 26, 26, 16, p.wall2); R(g, 163, 27, 24, 14, n ? p.lit : p.glass); VL(g, 171, 27, 40, p.wall2); VL(g, 179, 27, 40, p.wall2);
      // right balcony
      R(g, 190, 32, 12, 14, n ? p.lit : p.glass); HL(g, 189, 203, 38, p.slat);
      // reeds
      for (const [x, h] of [[130, 10], [134, 13], [138, 9], [208, 11], [224, 12], [227, 8]]) { VL(g, x, GY - h, GY + 2, p.reed); ELL(g, x, GY - h - 1, 1, 2, p.reedTop); }
      // egrets
      for (const [x, y] of [[150, 12], [166, 8], [196, 13]]) { P(g, x, y, p.egret); P(g, x - 1, y - 1, p.egret); P(g, x + 1, y - 1, p.egret); P(g, x + 2, y, p.egret); }
    },
  };

  // ---- T6 --------------------------------------------------------------------
  HOUSES.xixi = {
    sky: "day",
    draw(g, n) {
      const p = n ? { water: "#1f4258", water2: "#2f5c72", wall: "#b0a890", wall2: "#8a8474", wood: "#5a3e2a", roof: "#2e3438", roof2: "#3e464c",
        glass: "#2a3e50", lit: "#ffd98a", lotus: "#3f6e48", bloom: "#d87a9a", willow: "#4a7e4c", koi: "#e07a4a", pavilion: "#6e4a30" }
        : { water: "#86cad8", water2: "#aee0ea", wall: "#f4efe2", wall2: "#dcd4c2", wood: "#7a5436", roof: "#4a5258", roof2: "#5e6870",
        glass: "#bfe2ee", lit: "#d8f0f8", lotus: "#5f9e55", bloom: "#f29ab4", willow: "#7fbb66", koi: "#f08a4a", pavilion: "#9a6840" };
      ground(g, p.water2, p.water, null);
      for (let x = 8; x < W; x += 12) HL(g, x, x + 5, 50, p.water2);
      // willow on left
      VL(g, 118, 24, 46, p.wood); for (let x = 110; x <= 126; x += 2) { VL(g, x, 18 + Math.abs(x - 118), 30 + (x % 3) * 3, p.willow); }
      ELL(g, 118, 18, 9, 4, p.willow);
      // central walnut hall, two floors
      R(g, 150, 20, 44, 26, p.wall);
      R(g, 154, 24, 36, 18, n ? p.lit : p.glass); for (const x of [163, 172, 181]) VL(g, x, 24, 41, p.wood); HL(g, 154, 189, 33, p.wood);
      for (let y = 10; y <= 20; y++) { const t = (y - 10) / 10; const hw = Math.round(16 + 12 * t * t); HL(g, 172 - hw, 172 + hw, y, y % 3 ? p.roof : p.roof2); }
      P(g, 143, 19, p.roof2); P(g, 201, 19, p.roof2);
      R(g, 148, 44, 48, 2, p.wall2);
      // right water pavilion
      R(g, 202, 32, 18, 12, p.wall); for (const x of [202, 210, 219]) VL(g, x, 31, 44, p.pavilion);
      for (let y = 26; y <= 31; y++) { const hw = Math.round(6 + (y - 26) * 1.2); HL(g, 211 - hw, 211 + hw, y, p.roof); }
      // lotus pond left + koi
      for (const [x, y] of [[130, 46], [138, 48], [134, 44]]) ELL(g, x, y, 3, 1, p.lotus);
      flower(g, 134, 43, p.bloom, "#ffe08a");
      P(g, 206, 48, p.koi); P(g, 207, 48, p.koi); P(g, 214, 50, p.koi);
    },
  };

  HOUSES.wulin_yihao = {
    sky: "dusk",
    draw(g, n) {
      const p = n ? { g1: "#1e2230", g2: "#161a26", slab: "#2a2c36", slab2: "#3a3c48", glass: "#26344a", lit: "#ffd27a", gold: "#c8a04a",
        pool: "#2a6a8a", pool2: "#4aa0c0", wine: "#7a2a3a", sky2: "#1a2a44" }
        : { g1: "#c0c4cc", g2: "#a4a8b2", slab: "#3e4048", slab2: "#555862", glass: "#a8cbe2", lit: "#cfe6f6", gold: "#d8b25a",
        pool: "#6fc0dc", pool2: "#a6e0f0", wine: "#a8404e", sky2: "#b8c8dc" };
      ground(g, p.g1, p.g2, null);
      // distant skyline
      R(g, 112, 30, 10, 16, p.sky2); R(g, 124, 24, 8, 22, p.sky2);
      // black-gold sky penthouse: stacked slabs with glass
      R(g, 138, 14, 66, 8, p.slab); R(g, 134, 24, 74, 9, p.slab); R(g, 138, 35, 66, 11, p.slab);
      HL(g, 138, 203, 14, p.gold); HL(g, 134, 207, 24, p.gold); HL(g, 138, 203, 35, p.gold);
      for (let x = 141; x < 202; x += 6) { R(g, x, 16, 4, 5, n ? p.lit : p.glass); R(g, x, 26, 4, 6, n ? ((x % 12) ? p.lit : p.glass) : p.glass); R(g, x, 37, 4, 7, n ? ((x % 18) ? p.glass : p.lit) : p.glass); }
      // wine wall glow
      R(g, 140, 38, 8, 6, p.wine); for (let y = 39; y < 44; y += 2) HL(g, 141, 146, y, p.gold);
      // infinity pool on terrace
      R(g, 206, 41, 22, 4, p.pool); HL(g, 206, 227, 41, p.pool2); P(g, 212, 43, p.pool2);
      R(g, 204, 38, 24, 3, p.slab2);
    },
  };

  HOUSES.yunqi_rose = {
    sky: "day",
    draw(g, n) {
      const p = n ? { g1: "#2c3a3a", g2: "#223030", wall: "#b8ac9c", wall2: "#968a7c", roof: "#3e4a66", roof2: "#52607e", win: "#2a3448", lit: "#ffd98a",
        rose: "#b84a6a", leaf: "#3f6e48", stone: "#8a8478", water: "#3a6a88", hedge: "#345e40" }
        : { g1: "#b7d989", g2: "#94c46e", wall: "#f6efe2", wall2: "#ded2c0", roof: "#5a6a8c", roof2: "#7484a6", win: "#b8dcf0", lit: "#d4eefa",
        rose: "#e85a80", leaf: "#5f9e55", stone: "#d8d2c4", water: "#8fd0e4", hedge: "#5f9e55" };
      ground(g, p.g1, p.g2, p.g1);
      // French manor: central block + mansard roof + side wings
      R(g, 156, 18, 40, 28, p.wall); R(g, 138, 26, 18, 20, p.wall2); R(g, 196, 26, 18, 20, p.wall2);
      for (let y = 8; y <= 18; y++) { const hw = Math.round(14 + (y - 8) * 0.8); HL(g, 176 - hw, 176 + hw, y, y % 4 === 0 ? p.roof2 : p.roof); }
      for (let y = 20; y <= 26; y++) { const hw = Math.round(6 + (y - 20) * 1.2); HL(g, 147 - hw, 147 + hw, y, p.roof); HL(g, 205 - hw, 205 + hw, y, p.roof); }
      R(g, 170, 4, 3, 5, p.wall2);
      for (const x of [160, 170, 186]) { window_(g, x, 22, 5, 8, p.wall2, n ? p.lit : p.win); window_(g, x, 34, 5, 7, p.wall2, n ? p.lit : p.win); }
      archDoor(g, 172, 37, 8, 9, p.wall2, n ? p.lit : "#6a4a32");
      for (const x of [142, 204]) window_(g, x, 31, 6, 7, p.wall2, n ? p.lit : p.win);
      // Versailles rose fountain
      R(g, 120, 42, 14, 4, p.stone); R(g, 124, 38, 6, 4, p.stone); VL(g, 127, 34, 38, p.water); P(g, 125, 36, p.water); P(g, 129, 36, p.water);
      // roses
      for (const [x, y] of [[112, 42], [136, 44], [216, 42], [222, 44]]) { VL(g, x, y + 1, GY, p.leaf); flower(g, x, y, p.rose, "#ffe08a"); }
      HL(g, 214, 226, 45, p.hedge);
    },
  };

  HOUSES.jiangnanli = {
    sky: "day",
    draw(g, n) {
      const p = n ? { g1: "#2c3a38", g2: "#22302e", wall: "#c0bcaa", wall2: "#9a968a", roof: "#262a30", roof2: "#383c44", wood: "#5a3028",
        lit: "#ffc766", dark: "#1c1610", water: "#2a5268", lotus: "#3f6e48", lantern: "#c8402e" }
        : { g1: "#c8cdb8", g2: "#aeb49e", wall: "#f8f6ee", wall2: "#dcd8cc", roof: "#3a3e46", roof2: "#4e535c", wood: "#8a4438",
        lit: "#cfe4ee", dark: "#3a2418", water: "#8cccdc", lotus: "#5f9e55", lantern: "#e04a36" };
      ground(g, p.g1, p.g2, null);
      // courtyard wall with moon gate
      R(g, 108, 34, 30, 12, p.wall); for (let y = 30; y <= 34; y++) { const hw = Math.round(10 + (y - 30) * 1.5); HL(g, 123 - hw, 123 + hw, y, p.roof); }
      CIRC(g, 124, 41, 4, p.roof2); CIRC(g, 124, 41, 3, n ? "#1f4258" : "#a9d8e4");
      // main hall
      R(g, 150, 22, 54, 24, p.wall);
      for (const x of [152, 166, 188, 202]) VL(g, x, 22, 45, p.wood);
      for (let y = 10; y <= 22; y++) { const t = (y - 10) / 12; const hw = Math.round(18 + 16 * t * t); HL(g, 177 - hw, 177 + hw, y, y % 3 ? p.roof : p.roof2); }
      P(g, 142, 21, p.roof2); P(g, 141, 20, p.roof2); P(g, 212, 21, p.roof2); P(g, 213, 20, p.roof2);
      HL(g, 170, 184, 9, p.roof2);
      for (const x of [155, 191]) { R(g, x, 26, 9, 10, p.wood); for (let y = 28; y < 35; y += 2) HL(g, x + 1, x + 7, y, n ? p.lit : p.wall2); }
      archDoor(g, 172, 30, 10, 16, p.wood, n ? p.lit : p.dark);
      for (const x of [168, 186]) { R(g, x - 1, 25, 3, 4, p.lantern); }
      // octagonal gate on right wall
      R(g, 212, 34, 16, 12, p.wall);
      for (const [dx, dy] of [[0, -3], [0, 3], [-3, 0], [3, 0]]) R(g, 220 + dx - 1, 40 + dy - 1, 2, 2, p.roof2);
      R(g, 218, 38, 5, 5, n ? "#1f4258" : "#a9d8e4");
      ELL(g, 140, 48, 4, 1, p.lotus);
    },
  };

  // ---- T7 --------------------------------------------------------------------
  HOUSES.obsidian_fortress = {
    sky: "volcano",
    draw(g, n) {
      const p = n ? { rock: "#1e1a22", rock2: "#2c2630", obs: "#2a2634", obs2: "#3e3850", lava: "#ff6a2a", lava2: "#ffc04a",
        win: "#ff8a3a", rune: "#ff5a3a", dragon: "#e8a040" }
        : { rock: "#4a3a3a", rock2: "#5e4a48", obs: "#3a3446", obs2: "#524a64", lava: "#f0642a", lava2: "#ffb040",
        win: "#ffb060", rune: "#ff6a44", dragon: "#f0b050" };
      // volcano behind
      for (let y = 8; y <= 46; y++) { const hw = Math.round(6 + (y - 8) * 0.9); HL(g, 206 - hw, 206 + hw, y, p.rock); }
      LN(g, 204, 9, 200, 30, p.lava); LN(g, 208, 9, 212, 34, p.lava2); R(g, 203, 6, 6, 3, p.lava2);
      P(g, 202, 3, "#8a8a8a"); P(g, 208, 2, "#8a8a8a");
      ground(g, p.rock2, p.rock, null);
      LN(g, 120, 50, 150, 48, p.lava); HL(g, 150, 156, 49, p.lava2);
      // fortress keep with battlements
      R(g, 150, 18, 44, 28, p.obs); R(g, 188, 18, 6, 28, p.obs2);
      for (let x = 150; x < 194; x += 6) R(g, x, 15, 3, 3, p.obs);
      // twin spire towers
      for (const x of [140, 198]) { R(g, x, 14, 10, 32, p.obs2); TRI(g, x + 5, 4, 10, 6, p.obs); P(g, x + 5, 3, p.lava2); R(g, x + 4, 20, 2, 5, p.win); }
      // gate
      archDoor(g, 166, 30, 12, 16, p.obs2, n ? p.lava : "#120e14");
      R(g, 170, 36, 4, 10, n ? p.lava2 : "#2a1a18");
      for (const x of [156, 184]) R(g, x, 24, 3, 6, p.win);
      // runes
      for (const [x, y] of [[160, 34], [186, 34], [172, 22]]) { P(g, x, y, p.rune); P(g, x, y + 2, p.rune); P(g, x + 1, y + 1, p.rune); }
      // dragon silhouette
      LN(g, 116, 14, 124, 12, p.dragon); LN(g, 124, 12, 130, 15, p.dragon); P(g, 121, 9, p.dragon); P(g, 126, 9, p.dragon); P(g, 114, 15, p.dragon);
    },
  };

  HOUSES.atlantis = {
    sky: "sea",
    draw(g, n) {
      const p = n ? { sand: "#1e3a52", sand2: "#18324a", col: "#7aa8c0", col2: "#5a8aa6", dome: "#4aa8c8", dome2: "#7ad0e0",
        glow: "#8ff0ff", coral: "#c05a7a", weed: "#2f7a6a", whale: "#3a6a90", bubble: "#9adcf0" }
        : { sand: "#d8cfa8", sand2: "#c4ba92", col: "#e6f4f8", col2: "#bcdde8", dome: "#7fd4e6", dome2: "#b4ecf4",
        glow: "#e8ffff", coral: "#f0809a", weed: "#4aa890", whale: "#5a8ab0", bubble: "#ffffff" };
      ground(g, p.sand, p.sand2, null);
      // light rays
      if (!n) { LN(g, 150, 0, 140, 30, "#e6fbff"); LN(g, 200, 0, 210, 26, "#e6fbff"); }
      // temple base & steps
      R(g, 144, 42, 66, 4, p.col2); R(g, 148, 39, 58, 3, p.col);
      // columns
      for (const x of [152, 162, 190, 200]) { R(g, x, 24, 4, 15, p.col); VL(g, x + 3, 24, 38, p.col2); R(g, x - 1, 23, 6, 1, p.col2); }
      R(g, 149, 21, 56, 2, p.col);
      // crystal dome
      for (let y = 8; y <= 21; y++) { const t = (y - 8) / 13; const hw = Math.round(18 * Math.sqrt(t)); HL(g, 177 - hw, 177 + hw, y, y % 4 === 0 ? p.dome2 : p.dome); }
      P(g, 177, 6, p.glow); VL(g, 177, 5, 7, p.glow);
      archDoor(g, 172, 28, 10, 11, p.col2, n ? p.glow : "#3a7a98");
      // trident
      VL(g, 212, 26, 44, p.glow); HL(g, 209, 215, 28, p.glow); VL(g, 209, 25, 28, p.glow); VL(g, 215, 25, 28, p.glow);
      // coral & seaweed
      for (const x of [124, 130]) { VL(g, x, 36, 46, p.weed); P(g, x - 1, 38, p.weed); P(g, x + 1, 40, p.weed); }
      CIRC(g, 222, 43, 3, p.coral);
      // whale
      ELL(g, 112, 16, 8, 3, p.whale); LN(g, 104, 16, 101, 13, p.whale); LN(g, 104, 16, 101, 19, p.whale);
      for (const [x, y] of [[136, 22], [140, 16], [216, 14], [220, 20]]) RING(g, x, y, 1, p.bubble);
    },
  };

  HOUSES.sky_castle = {
    sky: "day",
    draw(g, n) {
      const p = n ? { isl: "#3a4a3a", isl2: "#2a3a44", rock: "#3a3e52", wall: "#b8c0d0", wall2: "#8e98ae", roof: "#3a6aa0", roof2: "#4e82ba",
        lit: "#ffd98a", win: "#2a3450", cloud: "#4a5878", rainbow: ["#c05a6a", "#c89a4a", "#8ab05a", "#5a90c0"], ship: "#8a6a4a" }
        : { isl: "#8fcf7a", isl2: "#6fb864", rock: "#a89880", wall: "#fbfaf6", wall2: "#dcdfea", roof: "#5a8fd0", roof2: "#7aaae2",
        lit: "#cfe6f6", win: "#a8d4ee", cloud: "#ffffff", rainbow: ["#f08a9a", "#f6cf6a", "#a8dc7a", "#7ab8ea"], ship: "#b98a55" };
      // floating island
      R(g, 140, 40, 70, 3, p.isl); for (let y = 43; y <= 52; y++) { const hw = Math.round(34 - (y - 43) * 3.4); if (hw > 0) HL(g, 175 - hw, 175 + hw, y, y < 46 ? p.isl2 : p.rock); }
      // clouds
      for (const [x, y] of [[112, 44], [214, 46], [124, 50]]) { ELL(g, x, y, 8, 3, p.cloud); ELL(g, x + 4, y - 2, 5, 3, p.cloud); }
      for (const [x, y, r] of [[10, 49, 9], [36, 46, 6], [62, 50, 8]]) { ELL(g, x, y, r, 3, p.cloud); ELL(g, x + 3, y - 2, Math.max(3, r - 3), 2, p.cloud); }
      // rainbow bridge left
      p.rainbow.forEach((c, i) => { for (let x = 104; x <= 142; x++) { const y = 38 - Math.round(Math.sin((x - 104) / 38 * Math.PI) * 12) + i; P(g, x, y, c); } });
      // castle
      R(g, 156, 22, 38, 18, p.wall); R(g, 188, 22, 6, 18, p.wall2);
      for (const [x, top] of [[148, 14], [196, 14]]) { R(g, x, top, 9, 26, p.wall); TRI(g, x + 4, top - 9, 9, 5, p.roof); P(g, x + 4, top - 10, p.roof2); R(g, x + 3, top + 6, 2, 4, n ? p.lit : p.win); }
      R(g, 170, 10, 10, 30, p.wall); TRI(g, 175, 1, 9, 6, p.roof2); VL(g, 175, 0, 1, "#e8c860");
      R(g, 173, 14, 3, 4, n ? p.lit : p.win);
      for (const x of [160, 184]) R(g, x, 26, 3, 5, n ? p.lit : p.win);
      archDoor(g, 171, 31, 8, 9, p.wall2, n ? p.lit : "#5a4a3a");
      // airship
      ELL(g, 216, 12, 9, 4, p.wall2); R(g, 214, 17, 5, 2, p.ship); VL(g, 216, 15, 17, p.ship);
    },
  };

  HOUSES.aurora_ice_palace = {
    sky: "aurora",
    draw(g, n) {
      const p = n ? { snow: "#8aa8c8", snow2: "#6a8ab0", ice: "#5aa8d8", ice2: "#8ad0ee", ice3: "#b8ecfa", lit: "#ffe9a8", pine: "#1e3a44", trunk: "#2a2a34" }
        : { snow: "#f4fbff", snow2: "#d6ecf8", ice: "#9ad8f0", ice2: "#c4ecfa", ice3: "#eafbff", lit: "#ffffff", pine: "#3f7a70", trunk: "#5a4a40" };
      ground(g, p.snow, p.snow2, p.snow);
      pine(g, 118, GY - 2, 22, p.pine, p.pine, p.trunk);
      pine(g, 220, GY - 2, 18, p.pine, p.pine, p.trunk);
      // central ice cathedral
      R(g, 158, 22, 36, 24, p.ice); VL(g, 190, 22, 45, p.ice2);
      TRI(g, 176, 6, 16, 18, p.ice2); TRI(g, 176, 9, 12, 12, p.ice3);
      for (const [x, top, h] of [[144, 18, 12], [202, 18, 12], [136, 26, 8], [212, 26, 8]]) { TRI(g, x, top, h, Math.round(h * 0.4), p.ice2); R(g, x - 2, top + h, 5, GY - top - h, p.ice); }
      // arched glowing windows
      for (const x of [163, 185]) { R(g, x, 30, 4, 9, p.ice3); if (n) R(g, x + 1, 31, 2, 7, p.lit); }
      archDoor(g, 172, 32, 8, 14, p.ice2, n ? p.lit : p.ice3);
      // sparkle
      P(g, 170, 14, p.ice3); P(g, 184, 26, p.ice3); P(g, 150, 30, p.ice3);
    },
  };

  HOUSES.hanging_gardens = {
    sky: "day",
    draw(g, n) {
      const p = n ? { stone: "#8a7048", stone2: "#6a5436", gold: "#c8a040", gold2: "#e8c860", leaf: "#3f6e48", leaf2: "#558a55",
        bloom: "#c05a7a", water: "#3a7a9a", bfly: "#e8c860" }
        : { stone: "#e0c48a", stone2: "#c4a468", gold: "#e8b840", gold2: "#ffe08a", leaf: "#5f9e55", leaf2: "#7fbb66",
        bloom: "#f07a9a", water: "#8fd0e4", bfly: "#ffe08a" };
      // low ground strip running the full width beneath the terraces
      R(g, 0, GY, W, 1, p.leaf); R(g, 0, GY + 1, W, H - GY - 1, p.stone2);
      // terraces
      const tiers = [[124, 206, 40], [132, 200, 33], [140, 194, 26], [148, 188, 19]];
      tiers.forEach(([x0, x1, y], i) => {
        R(g, x0, y, x1 - x0, 46 - y > 7 ? 7 : 46 - y, i % 2 ? p.stone2 : p.stone);
        HL(g, x0, x1, y, p.leaf);
        for (let x = x0 + 2; x < x1; x += 6) { CIRC(g, x, y - 2, 2, (x % 12) ? p.leaf2 : p.leaf); if (x % 12 === 2) P(g, x, y - 3, p.bloom); }
        for (let x = x0 + 3; x < x1; x += 8) VL(g, x, y + 1, y + 3, p.leaf2);
      });
      for (let y = 40; y < 46; y += 3) HL(g, 124, 206, y, p.stone2);
      // golden pavilion on top
      R(g, 160, 10, 18, 9, p.gold); for (const x of [160, 168, 177]) VL(g, x, 10, 19, p.stone2);
      for (let y = 4; y <= 10; y++) { const hw = Math.round(6 + (y - 4) * 1.2); HL(g, 169 - hw, 169 + hw, y, p.gold2); }
      P(g, 169, 3, p.gold2);
      // water channel
      VL(g, 168, 20, 46, p.water); VL(g, 169, 20, 46, p.water);
      archDoor(g, 164, 38, 9, 8, p.stone2, n ? "#ffd98a" : "#5a4428");
      for (const [x, y] of [[116, 24], [214, 20], [210, 30]]) { P(g, x, y, p.bfly); P(g, x + 1, y - 1, p.bfly); P(g, x - 1, y - 1, p.bfly); }
    },
  };

  // ---- T8 --------------------------------------------------------------------
  HOUSES.lunar_base = {
    sky: "space",
    draw(g, n) {
      const p = n ? { surf: "#6a6e80", surf2: "#525666", crat: "#424656", mod: "#b8bcc8", mod2: "#8a8e9c", glass: "#7ad0f0", gold: "#d8b050",
        earth: "#3a7ad0", earth2: "#5ab070", flag: "#e0504a", rover: "#c8ccd4" }
        : { surf: "#c8c8d0", surf2: "#b0b0ba", crat: "#9a9aa6", mod: "#f0f0f4", mod2: "#c8c8d2", glass: "#7ac8ea", gold: "#e8c060",
        earth: "#4a8ae0", earth2: "#6ac080", flag: "#e0504a", rover: "#e0e0e6" };
      ground(g, p.surf, p.surf2, null);
      for (const [x, y, r] of [[112, 50, 3], [140, 51, 2], [214, 50, 3], [226, 49, 2]]) { ELL(g, x, y, r, 1, p.crat); }
      // earth in sky
      CIRC(g, 122, 12, 6, p.earth); CIRC(g, 120, 11, 2, p.earth2); CIRC(g, 124, 14, 2, p.earth2);
      // habitat modules
      ELL(g, 170, 36, 16, 10, p.mod); R(g, 154, 36, 33, 10, p.mod); HL(g, 156, 184, 45, p.mod2);
      R(g, 186, 38, 18, 8, p.mod2); ELL(g, 204, 42, 3, 4, p.mod);
      R(g, 140, 38, 14, 8, p.mod2);
      CIRC(g, 170, 34, 4, p.glass); RING(g, 170, 34, 5, p.mod2);
      R(g, 190, 40, 4, 3, p.glass); R(g, 144, 40, 4, 3, p.glass);
      // gold foil lander legs
      for (const x of [158, 182]) LN(g, x, 44, x - 3 + (x > 170 ? 6 : 0), 47, p.gold);
      // solar panels
      R(g, 206, 32, 16, 6, "#2a4a8a"); for (let x = 210; x < 222; x += 4) VL(g, x, 32, 37, "#6a8ac0"); VL(g, 213, 38, 46, p.mod2);
      // antenna to earth (laser)
      VL(g, 170, 20, 26, p.mod2); ELL(g, 170, 19, 4, 2, p.mod); LN(g, 166, 18, 128, 13, n ? "#7affd0" : "#9affe0");
      // flag
      VL(g, 130, 32, 46, p.mod2); R(g, 131, 32, 6, 4, p.flag);
      // rover
      R(g, 118, 42, 8, 2, p.rover); P(g, 119, 45, "#202028"); P(g, 125, 45, "#202028"); VL(g, 124, 39, 42, p.mod2);
    },
  };

  HOUSES.rocket = {
    sky: "space",
    draw(g, n) {
      const p = n ? { hull: "#c8ccd8", hull2: "#969cb0", red: "#c8403a", win: "#7ad0f0", flame: "#ff9a3a", flame2: "#ffe08a",
        pad: "#3a3e50", pad2: "#2a2e3c", ufo: "#8ad0c0", ufo2: "#d8fff0", tower: "#6a7080" }
        : { hull: "#fbfbfd", hull2: "#d4d8e2", red: "#e0504a", win: "#8ad8f4", flame: "#ff9a3a", flame2: "#ffe08a",
        pad: "#9aa0b0", pad2: "#82889a", ufo: "#9ae0d0", ufo2: "#ffffff", tower: "#8a90a0" };
      ground(g, p.pad, p.pad2, null);
      // launch tower
      VL(g, 146, 8, 46, p.tower); VL(g, 150, 8, 46, p.tower); for (let y = 10; y < 46; y += 5) { HL(g, 146, 150, y, p.tower); LN(g, 146, y, 150, y + 4, p.tower); }
      HL(g, 150, 166, 20, p.tower);
      // starship body
      R(g, 168, 12, 18, 32, p.hull); VL(g, 183, 12, 43, p.hull2);
      for (let y = 2; y <= 12; y++) { const hw = Math.round((y - 2) * 0.9); HL(g, 177 - hw, 177 + hw, y, y < 7 ? p.red : p.hull); }
      // fins
      for (let j = 0; j < 10; j++) { HL(g, 168 - Math.round(j * 0.7), 168, 34 + j, p.red); HL(g, 186, 186 + Math.round(j * 0.7), 34 + j, p.red); }
      for (const y of [16, 23, 30]) { CIRC(g, 174, y, 2, p.win); CIRC(g, 180, y, 2, p.win); }
      R(g, 170, 44, 14, 2, p.hull2);
      // engine flame
      TRI_DOWN(g, 177, 46, 7, 5, p.flame); TRI_DOWN(g, 177, 46, 4, 2, p.flame2);
      // ufo escort
      ELL(g, 208, 16, 8, 2, p.ufo); ELL(g, 208, 14, 4, 2, p.ufo2); P(g, 204, 18, p.flame2); P(g, 212, 18, p.flame2);
      if (n) for (let y = 4; y < 30; y += 6) P(g, 124 - (y % 3), y, "#9ab0e0");
    },
  };

  HOUSES.mars_dome = {
    sky: "mars",
    draw(g, n) {
      const p = n ? { surf: "#6a3a2c", surf2: "#542c22", rock: "#7a4636", dome: "#6aa8c0", dome2: "#8ac4d8", frame: "#9aa0aa",
        green: "#3f8a55", plant: "#6ad08a", lamp: "#c080ff", heli: "#d8d8e0" }
        : { surf: "#c8704a", surf2: "#b05e3c", rock: "#d8845a", dome: "#b8e4f0", dome2: "#dcf4fa", frame: "#e8ecf0",
        green: "#5fae6c", plant: "#8fd070", lamp: "#d8a0ff", heli: "#f4f4f8" };
      ground(g, p.surf, p.surf2, null);
      for (const [x, y] of [[112, 50], [122, 48], [220, 50], [226, 47]]) CIRC(g, x, y, 1, p.rock);
      // canyon mesas
      R(g, 108, 36, 14, 10, p.rock); R(g, 214, 38, 16, 8, p.rock);
      // glass dome
      for (let y = 12; y <= 46; y++) { const t = (46 - y) / 34; const hw = Math.round(32 * Math.sqrt(1 - t * t)); HL(g, 168 - hw, 168 + hw, y, p.dome); }
      for (let y = 12; y <= 46; y++) { const t = (46 - y) / 34; const hw = Math.round(32 * Math.sqrt(1 - t * t)); P(g, 168 - hw, y, p.frame); P(g, 168 + hw, y, p.frame); }
      for (const dx of [-16, 0, 16]) { for (let y = 12 + Math.abs(dx) / 2; y <= 46; y++) P(g, 168 + dx * (1 - (46 - y) / 60), y, p.frame); }
      for (let y = 24; y <= 40; y += 8) { const t = (46 - y) / 34; const hw = Math.round(32 * Math.sqrt(1 - t * t)); HL(g, 168 - hw, 168 + hw, y, p.frame); }
      HL(g, 136, 200, 46, p.frame);
      // habitat inside
      R(g, 156, 36, 22, 10, p.frame); ELL(g, 167, 36, 11, 4, n ? "#e8e0d0" : "#ffffff");
      archDoor(g, 164, 39, 6, 7, p.frame, n ? "#ffd98a" : "#6a8aa0");
      // hydroponic carrots under purple lamps
      for (const x of [144, 150, 186, 192]) { VL(g, x, 42, 45, p.green); P(g, x, 41, p.plant); P(g, x, 40, p.lamp); }
      // helicopter
      R(g, 206, 40, 6, 3, p.heli); HL(g, 203, 215, 39, p.heli); VL(g, 209, 39, 40, p.heli); P(g, 212, 41, p.heli);
    },
  };

  HOUSES.saturn_ring_station = {
    sky: "space",
    draw(g, n) {
      const p = n ? { ring: "#a89878", ring2: "#c8b890", ring3: "#7a6e58", st: "#c8ccd8", st2: "#8e94a8", gold: "#d8b050", lit: "#9ae0ff", ice: "#bfe8ff" }
        : { ring: "#d8c8a0", ring2: "#efe2be", ring3: "#b8a880", st: "#fbfbfd", st2: "#d0d4e0", gold: "#e8c060", lit: "#8ad0f0", ice: "#e8f8ff" };
      // saturn rings sweeping diagonally
      for (let k = 0; k < 4; k++) for (let x = 0; x < W; x++) { const y = 40 - Math.round((x - 84) * 0.2) + k * 2; P(g, x, y, k === 1 ? p.ring2 : k === 3 ? p.ring3 : p.ring); }
      // station ring habitat
      RING(g, 176, 26, 16, p.st, 3); RING(g, 176, 26, 17, p.st2, 1);
      CIRC(g, 176, 26, 6, p.st); RING(g, 176, 26, 6, p.gold, 1);
      for (const [dx, dy] of [[0, -11], [0, 11], [-11, 0], [11, 0]]) R(g, 176 + dx - 1, 26 + dy - 1, 2, 2, p.st2);
      VL(g, 176, 15, 20, p.st2); HL(g, 165, 170, 26, p.st2); HL(g, 182, 187, 26, p.st2);
      for (const a of [[166, 16], [186, 16], [166, 36], [186, 36]]) R(g, a[0], a[1], 2, 2, n ? p.lit : "#7ab8e0");
      // solar wings
      R(g, 146, 22, 12, 8, "#2a4a8a"); R(g, 194, 22, 12, 8, "#2a4a8a"); HL(g, 146, 157, 26, "#6a8ac0"); HL(g, 194, 205, 26, "#6a8ac0");
      // ice crystals
      for (const [x, y] of [[124, 18], [214, 12], [220, 30], [130, 34]]) { P(g, x, y, p.ice); P(g, x + 1, y, p.ice); P(g, x, y + 1, p.ice); }
      // tractor beam
      LN(g, 190, 30, 214, 34, n ? "#7affd0" : "#a0f0e0");
    },
  };

  HOUSES.dyson_sphere = {
    sky: "space",
    draw(g, n) {
      const p = n ? { sun: "#ffb030", sun2: "#ffe08a", gold: "#c89838", gold2: "#f0cc60", panel: "#8a6a28", sail: "#f0d880" }
        : { sun: "#ffc040", sun2: "#fff0b0", gold: "#e0b040", gold2: "#ffe08a", panel: "#b88a30", sail: "#fff0b0" };
      // star
      CIRC(g, 176, 27, 13, p.sun); CIRC(g, 176, 27, 9, p.sun2);
      // dyson ring bands
      for (let a = 0; a < 360; a += 3) {
        const r = a * Math.PI / 180;
        const x = 176 + Math.round(Math.cos(r) * 26), y = 27 + Math.round(Math.sin(r) * 12);
        R(g, x, y, 2, 2, (a / 3) % 2 ? p.gold : p.panel);
      }
      for (let a = 0; a < 360; a += 3) {
        const r = a * Math.PI / 180;
        const x = 176 + Math.round(Math.cos(r) * 14), y = 27 + Math.round(Math.sin(r) * 24);
        if (y < 50) P(g, x, y, (a / 3) % 2 ? p.gold2 : p.gold);
      }
      RING(g, 176, 27, 20, p.gold2, 1);
      // flares
      for (const [x, y] of [[176, 8], [160, 18], [192, 18], [160, 36], [192, 36]]) P(g, x, y, p.sun2);
      // photon sail ship
      TRI(g, 124, 30, 8, 5, p.sail); R(g, 123, 38, 3, 2, p.gold);
      LN(g, 130, 34, 150, 30, p.sail);
    },
  };

  // ---- T9 --------------------------------------------------------------------
  HOUSES.quantum_mirror = {
    sky: "dusk",
    draw(g, n) {
      const p = n ? { c1: "#7a6ad0", c2: "#a898f0", c3: "#d8ccff", base: "#3a3460", gate: "#6af0e0", prism: ["#ff7a9a", "#ffd06a", "#7ae0a0", "#7ab8ff"] }
        : { c1: "#b0a4f0", c2: "#d0c8fa", c3: "#f0ecff", base: "#8a80c0", gate: "#4ad0c0", prism: ["#f08aa0", "#f6d27a", "#8ae0a8", "#8ac0f8"] };
      // floating crystal palace + mirror image below
      const drawPalace = (flip) => {
        const Y = (y) => flip ? 50 - y + 4 : y;
        const put = (x, y, c) => P(g, x, Y(y), c);
        for (let y = 14; y <= 36; y++) for (let x = 150; x <= 202; x++) put(x, y, p.c1);
        for (let y = 2; y <= 14; y++) { const hw = Math.round((y - 2) * 0.8); for (let x = 176 - hw; x <= 176 + hw; x++) put(x, y, p.c2); }
        for (const cx of [142, 210]) for (let y = 10; y <= 36; y++) { const hw = y < 18 ? Math.round((y - 10) * 0.6) : 4; for (let x = cx - hw; x <= cx + hw; x++) put(x, y, p.c2); }
        for (let x = 146; x <= 206; x++) { put(x, 37, p.base); put(x, 38, p.base); }
        for (const x of [156, 166, 186, 196]) for (let y = 20; y < 30; y++) { put(x, y, p.c3); put(x + 1, y, p.c3); }
        for (let y = 24; y < 36; y++) for (let x = 173; x <= 179; x++) put(x, y, p.c3);
      };
      drawPalace(false);
      // mirrored reflection: the palace base and lower walls flipped across the mirror line y=39, fading downward
      {
        const src = g.slice();
        const keep = [40, 41, 42, 44, 46];
        for (const y of keep) {
          const sy = 79 - y;
          for (let x = 136; x <= 216; x++) {
            const c = src[sy * W + x];
            if (c === null || c === p.gate || g[y * W + x] !== null) continue;
            if (y >= 47 && (x >> 1) % 2 === 1) continue;
            if (y >= 50 && x % 2 === 1) continue;
            P(g, x, y, y < 47 ? c : p.base);
          }
        }
        HL(g, 140, 212, 39, p.c3);
      }
      // prism light beams
      p.prism.forEach((c, i) => LN(g, 176, 14, 118 + i * 0, 22 + i * 3, c));
      p.prism.forEach((c, i) => LN(g, 176, 14, 226, 20 + i * 3, c));
      // star gates
      RING(g, 122, 38, 6, p.gate, 1); RING(g, 224, 40, 5, p.gate, 1);
    },
  };

  HOUSES.wormhole = {
    sky: "space",
    draw(g, n) {
      const p = n ? { hull: "#3a3648", hull2: "#54506a", edge: "#7a7494", wh: ["#6a4ad0", "#9a6af0", "#d0a8ff", "#f0e0ff"], lit: "#8af0ff" }
        : { hull: "#5a5670", hull2: "#74708c", edge: "#9a96b4", wh: ["#7a5ae0", "#a880f4", "#d8b8ff", "#ffffff"], lit: "#6ad8f0" };
      // einstein-rosen swirl
      for (let k = 0; k < 4; k++) {
        for (let a = 0; a < 720; a += 4) {
          const r = a * Math.PI / 180, rad = 3 + a / 720 * (22 - k * 0);
          const x = 176 + Math.round(Math.cos(r + k * 1.57) * rad * 1.25), y = 26 + Math.round(Math.sin(r + k * 1.57) * rad * 0.8);
          P(g, x, y, p.wh[k]);
        }
      }
      CIRC(g, 176, 26, 3, "#05040c");
      // ark hull crossing the wormhole horizontally
      R(g, 120, 30, 100, 7, p.hull); HL(g, 120, 219, 30, p.edge); 
      for (let j = 0; j < 8; j++) VL(g, 120 - j, 33 - Math.round(j * 0.3), 33 + Math.round(j * 0.3), p.hull2);
      TRI(g, 0, 0, 0, 0, null);
      for (let j = 0; j < 10; j++) { VL(g, 220 + j, 30 + Math.round(j * 0.35), 36 - Math.round(j * 0.35), p.hull2); }
      for (let x = 128; x < 214; x += 7) R(g, x, 32, 3, 2, n ? p.lit : "#bfefff");
      R(g, 166, 24, 20, 6, p.hull2); R(g, 170, 26, 12, 2, n ? p.lit : "#bfefff");
      // fins
      LN(g, 136, 37, 130, 44, p.edge); LN(g, 206, 37, 212, 44, p.edge);
    },
  };

  HOUSES.time_clocktower = {
    sky: "dusk",
    draw(g, n) {
      const p = n ? { stone: "#5a4a3a", stone2: "#46382c", roof: "#2e3a4a", roof2: "#3e4c60", gold: "#d8a840", gold2: "#f4d070", face: "#e8dcc0",
        hand: "#2a2018", lit: "#ffd98a", gear: "#a8802e", rift: "#8af0ff" }
        : { stone: "#b89a74", stone2: "#9a7e5c", roof: "#4a5a70", roof2: "#60728a", gold: "#e8b840", gold2: "#ffe08a", face: "#fff8e6",
        hand: "#3a2c1c", lit: "#d8ecf4", gear: "#d8a840", rift: "#5ad0f0" };
      ground(g, p.stone2, p.stone2, null);
      // side wings
      R(g, 136, 32, 22, 14, p.stone); R(g, 196, 32, 22, 14, p.stone);
      for (let y = 26; y <= 32; y++) { const hw = Math.round((y - 25) * 1.8); HL(g, 147 - hw, 147 + hw, y, p.roof); HL(g, 207 - hw, 207 + hw, y, p.roof); }
      R(g, 142, 36, 4, 6, n ? p.lit : p.face); R(g, 208, 36, 4, 6, n ? p.lit : p.face);
      // clock tower
      R(g, 160, 14, 34, 32, p.stone); VL(g, 191, 14, 45, p.stone2);
      for (let y = 4; y <= 14; y++) { const hw = Math.round((y - 3) * 1.6); HL(g, 177 - hw, 177 + hw, y, y % 3 ? p.roof : p.roof2); }
      VL(g, 177, 0, 4, p.gold); HL(g, 175, 179, 2, p.gold);
      CIRC(g, 177, 25, 9, p.gold); CIRC(g, 177, 25, 7, p.face);
      VL(g, 177, 20, 25, p.hand); HL(g, 177, 181, 25, p.hand);
      for (const [x, y] of [[177, 18], [177, 32], [170, 25], [184, 25]]) P(g, x, y, p.hand);
      archDoor(g, 173, 37, 8, 9, p.stone2, n ? p.lit : "#3a2a1c");
      // gears
      for (const [cx, cy, r] of [[128, 20, 5], [220, 18, 6]]) { RING(g, cx, cy, r, p.gear, 2); for (let a = 0; a < 8; a++) { const t = a * Math.PI / 4; P(g, cx + Math.round(Math.cos(t) * (r + 1)), cy + Math.round(Math.sin(t) * (r + 1)), p.gear); } CIRC(g, cx, cy, 1, p.gear); }
      // time rift
      for (let y = 6; y < 40; y++) P(g, 112 + Math.round(Math.sin(y / 3) * 2), y, p.rift);
    },
  };

  HOUSES.galactic_core = {
    sky: "space",
    draw(g, n) {
      const p = n ? { neb: ["#3a6a5a", "#5a4a9a", "#8a5ab0"], jade: "#3aa888", jade2: "#6ad0b0", white: "#d8e8e0", gold: "#e8c060", core: "#fff4c8" }
        : { neb: ["#9ad0c0", "#b0a4e0", "#d0b0ea"], jade: "#5cc8a4", jade2: "#8fe0c8", white: "#ffffff", gold: "#f0cc60", core: "#fffbe0" };
      // spiral nebula
      for (let k = 0; k < 3; k++) for (let a = 0; a < 540; a += 5) {
        const r = a * Math.PI / 180, rad = 4 + a / 540 * 40;
        const x = 176 + Math.round(Math.cos(r + k * 2.1) * rad), y = 24 + Math.round(Math.sin(r + k * 2.1) * rad * 0.45);
        if (x < 76 && (x + y + k) % 3 !== 0) continue; P(g, x, y, p.neb[k]);
      }
      CIRC(g, 176, 24, 4, p.core);
      // jade celestial pavilion
      R(g, 160, 26, 32, 16, p.jade); VL(g, 189, 26, 41, p.jade2);
      for (let y = 18; y <= 26; y++) { const t = (y - 18) / 8; const hw = Math.round(10 + 12 * t * t); HL(g, 176 - hw, 176 + hw, y, p.jade2); }
      P(g, 153, 25, p.jade2); P(g, 199, 25, p.jade2);
      for (let y = 11; y <= 18; y++) { const t = (y - 11) / 7; const hw = Math.round(5 + 7 * t * t); HL(g, 176 - hw, 176 + hw, y, p.jade); }
      P(g, 176, 9, p.gold);
      for (const x of [164, 184]) R(g, x, 30, 4, 6, n ? "#fff0b0" : p.white);
      archDoor(g, 172, 33, 8, 9, p.jade2, n ? "#fff0b0" : "#2a6a5a");
      // white jade bridge
      for (let x = 104; x <= 160; x++) { const y = 42 - Math.round(Math.sin((x - 104) / 56 * Math.PI) * 4); P(g, x, y, p.white); P(g, x, y + 1, p.white); if (x % 6 === 0) P(g, x, y - 2, p.white); }
      R(g, 156, 42, 40, 3, p.white);
      for (let x = 192; x <= 226; x++) { const y = 42 - Math.round(Math.sin((x - 192) / 34 * Math.PI) * 3); P(g, x, y, p.white); P(g, x, y + 1, p.white); }
    },
  };

  HOUSES.singularity_court = {
    sky: "space",
    draw(g, n) {
      const p = n ? { disk: "#ffb050", disk2: "#ffe0a0", disk3: "#c87030", gold: "#c8a040", gold2: "#f0cc60", black: "#020204", throne: "#2a2430", court: "#3a3040" }
        : { disk: "#ffb860", disk2: "#fff0c0", disk3: "#e08840", gold: "#e0b850", gold2: "#ffe08a", black: "#0a0810", throne: "#4a4050", court: "#5a4c60" };
      // gargantua: accretion disk + lensed ring
      ELL(g, 176, 24, 50, 5, p.disk3); ELL(g, 176, 24, 44, 3, p.disk);
      RING(g, 176, 22, 17, p.disk2, 2); RING(g, 176, 22, 14, p.disk, 1);
      CIRC(g, 176, 22, 12, p.black);
      HL(g, 124, 228, 25, p.disk2);
      // throne court in front
      R(g, 146, 40, 60, 8, p.court); HL(g, 144, 207, 40, p.gold);
      for (const x of [150, 160, 192, 202]) { R(g, x, 34, 4, 6, p.gold); P(g, x + 1, 33, p.gold2); }
      R(g, 170, 30, 12, 14, p.throne); R(g, 168, 34, 16, 10, p.throne); HL(g, 170, 181, 30, p.gold2); P(g, 176, 28, p.gold2);
      R(g, 172, 36, 8, 8, p.court);
      for (let y = 44; y < 50; y += 2) HL(g, 168, 184, y, p.gold);
    },
  };

  // ---- T10 -------------------------------------------------------------------
  HOUSES.secret_palace = {
    sky: "space",
    draw(g, n) {
      const p = n ? { red: "#a8302a", red2: "#c8443a", gold: "#d8a840", gold2: "#f8d878", wall: "#8a2a2a", plat: "#d8d0c0", cloud: "#6a6090",
        dragon: "#f0c850", jade: "#4ac0a0" }
        : { red: "#d0403a", red2: "#e8584a", gold: "#f0c040", gold2: "#ffe89a", wall: "#c03838", plat: "#fbf6ea", cloud: "#e0dcf8",
        dragon: "#ffd860", jade: "#6ad8b8" };
      // clouds
      for (const [x, y] of [[112, 46], [214, 48], [126, 50]]) { ELL(g, x, y, 9, 3, p.cloud); ELL(g, x + 5, y - 2, 5, 2, p.cloud); }
      for (const [x, y, r] of [[8, 50, 9], [34, 47, 6], [60, 51, 8]]) { ELL(g, x, y, r, 3, p.cloud); ELL(g, x + 4, y - 2, Math.max(3, r - 4), 2, p.cloud); }
      // white marble terrace
      R(g, 128, 42, 96, 4, p.plat); HL(g, 126, 225, 42, p.gold2);
      for (let x = 130; x < 224; x += 6) VL(g, x, 43, 45, p.cloud);
      // side halls
      for (const cx of [142, 210]) {
        R(g, cx - 10, 30, 20, 12, p.wall); for (const x of [cx - 9, cx, cx + 8]) VL(g, x, 30, 41, p.red2);
        for (let y = 24; y <= 30; y++) { const t = (y - 24) / 6; const hw = Math.round(8 + 6 * t * t); HL(g, cx - hw, cx + hw, y, p.gold); }
      }
      // main hall, double eaves
      R(g, 158, 22, 38, 20, p.wall);
      for (const x of [160, 170, 184, 194]) VL(g, x, 22, 41, p.red2);
      for (let y = 15; y <= 22; y++) { const t = (y - 15) / 7; const hw = Math.round(14 + 12 * t * t); HL(g, 177 - hw, 177 + hw, y, y % 2 ? p.gold : p.gold2); }
      for (let y = 8; y <= 14; y++) { const t = (y - 8) / 6; const hw = Math.round(8 + 8 * t * t); HL(g, 177 - hw, 177 + hw, y, y % 2 ? p.gold : p.gold2); }
      R(g, 164, 14, 26, 2, p.red);
      P(g, 150, 21, p.gold2); P(g, 204, 21, p.gold2); P(g, 177, 6, p.gold2);
      archDoor(g, 173, 32, 9, 10, p.gold, n ? "#ffe9a8" : "#5a1a1a");
      for (const x of [163, 188]) R(g, x, 26, 4, 6, n ? "#ffe9a8" : "#f8e0b0");
      // star river dragon
      for (let x = 104; x < 150; x++) { const y = 12 + Math.round(Math.sin(x / 5) * 4); P(g, x, y, p.dragon); P(g, x, y + 1, p.dragon); }
      P(g, 150, 11, p.dragon); P(g, 151, 10, p.jade);
      for (let x = 204; x < 228; x += 3) P(g, x, 8 + (x % 2), p.gold2);
    },
  };

  HOUSES.moganshan_cabin = { raw: MOGANSHAN_CABIN };

  // extra sky palettes for extreme biomes (left side stays calm for the title)
  Object.assign(SKY, {
    volcanoDay:   { bg: "#f3dccf", cloud: "#fbeee6", sun: "#ff9a4a", glow: "#ffd0a0" },
    volcanoNight: { bg: "#261a22", star: "#ffd0a0", dim: "#8a5a5a", moon: "#ffe0b0" },
    auroraDay:    { bg: "#d9eef8", cloud: "#f2fbff", sun: "#ffe08a", glow: "#fff4c8" },
    auroraNight:  { bg: "#0f1f3a", star: "#e8f8ff", dim: "#4f7aa0" },
    marsDay:      { bg: "#f6dcc8", cloud: "#fceee2", sun: "#ffb060", glow: "#ffdcb0" },
    marsNight:    { bg: "#2a1a22", star: "#ffe0c0", dim: "#8a6070" },
  });

  function skyFor(kind, night) {
    kind = kind || "day";
    if (kind === "day" && night) return SKY.night;
    if (kind === "warm" && night) return SKY.warmNight;
    if (kind === "warm") return SKY.warmDay;
    const key = kind + (night ? "Night" : "Day");
    return SKY[key] || (night ? SKY.night : SKY.day);
  }

  function skyMarkup(kind, night) {
    const s = skyFor(kind, night);
    let out = night ? skyNight(s, {}) : skyDay(s, { sun: kind !== "space" || true });
    if (kind === "aurora" && night) {
      const cols = ["#3ad8a0", "#5ae0c8", "#8a7ae8", "#4ab8e0"];
      cols.forEach((c, i) => { let d = ""; for (let x = 0; x < W; x += 1) { const y = 4 + i * 2 + Math.round(Math.sin((x + i * 9) / 14) * 3); d += "M" + x + " " + y + "h1v2h-1Z"; } out += '<path fill="' + c + '" opacity=".75" d="' + d + '"/>'; });
    }
    if (kind === "aurora" && !night) {
      let d = ""; for (let x = 0; x < W; x++) { const y = 3 + Math.round(Math.sin(x / 14) * 2); d += "M" + x + " " + y + "h1v1h-1Z"; } out += '<path fill="#bfeede" d="' + d + '"/>';
    }
    if (kind === "space" || kind === "mars") {
      out = out.replace(/<path fill="#[0-9a-f]{6}" d="M108 6h5v1h2v2h1v6h-1v2h-2v1h-5v-1h-2v-2h-1V9h1V7h2Z"\/>/, "");
    }
    return out;
  }


  // ---- 4-layer pixel-art backdrop & foreground engine (Moganshan parity) ----
  function mtnLayer(g, x0, x1, base, peaks, c) {
    for (let x = x0; x <= x1; x++) {
      let top = base;
      for (const [px, py, hw] of peaks) {
        const d = Math.abs(x - px);
        if (d < hw) {
          const y = py + Math.floor((d * (base - py)) / hw);
          const step = Math.floor(y / 2) * 2;
          if (step < top) top = step;
        }
      }
      if (top < base) VL(g, x, top, base, c);
    }
  }
  function hillBand(g, x0, x1, base, fn, c) {
    for (let x = x0; x <= x1; x++) {
      const y = Math.round(fn(x));
      if (y < base) VL(g, x, Math.max(0, y), base, c);
    }
  }
  function treeLine(g, x0, x1, base, seed, c1, c2) {
    for (let x = x0; x <= x1; x += 3) {
      const h = 3 + ((x * 7 + seed * 13) % 6);
      for (let j = 0; j < h; j++) {
        const hw = Math.min(2, Math.floor(j * 0.45));
        HL(g, x - hw, x + hw, base - h + j, j % 2 === 0 ? c1 : c2);
      }
    }
  }
  function pineForest(g, specs, hi, mid, dark, trunk) {
    for (const [x, base, h] of specs) {
      for (let j = 0; j < h; j++) {
        const tier = j % 4;
        const hw = Math.min(Math.floor(j * 0.44) + (tier === 3 ? 1 : 0), 7);
        const col = tier === 3 ? dark : (tier === 0 ? hi : mid);
        HL(g, x - hw, x + hw, base - h + j, col);
        if (hw >= 2 && tier === 1) P(g, x - hw + 1, base - h + j, hi);
        if (hw >= 2 && tier === 2) P(g, x + hw - 1, base - h + j, dark);
      }
      R(g, x, base, 1, 2, trunk);
    }
  }
  function skyline(g, base, towers, body, shade, win, night) {
    for (const [x, w, h, roof] of towers) {
      const y = base - h;
      R(g, x, y, w, h, body);
      VL(g, x + w - 1, y, base, shade);
      if (roof === 1) { VL(g, x + (w >> 1), y - 4, y - 1, shade); }
      else if (roof === 2) { R(g, x + 2, y - 2, Math.max(2, w - 4), 2, shade); }
      else if (roof === 3) { TRI(g, x + (w >> 1), y - 3, 3, Math.max(2, (w >> 1) - 1), shade); }
      if (win) {
        for (let wy = y + 2; wy < base - 2; wy += 3) {
          for (let wx = x + 2; wx < x + w - 2; wx += 3) {
            if (((wx * 11 + wy * 7) % (night ? 3 : 5)) === 0) P(g, wx, wy, win);
          }
        }
      }
    }
  }
  function cloudBank(g, puffs, topC, midC, shadeC) {
    for (const [cx, cy, rx, ry] of puffs) {
      ELL(g, cx, cy + 1, rx, ry, shadeC);
      ELL(g, cx, cy, rx, ry, midC);
      ELL(g, cx - 1, cy - 1, Math.max(2, rx - 2), Math.max(1, ry - 1), topC);
    }
  }
  function lakeShimmer(g, x0, x1, y0, h, water, hi, spark) {
    R(g, x0, y0, x1 - x0 + 1, h, water);
    HL(g, x0, x1, y0, hi);
    for (let x = x0 + 4; x < x1 - 6; x += 15) {
      const y = y0 + 1 + ((x * 5) % Math.max(1, h - 2));
      HL(g, x, x + 5 + (x % 4), y, hi);
      if (spark && x % 2 === 0) HL(g, x + 1, x + 3, y, spark);
    }
  }
  function waterReflect(g, x, y0, w, h, c1, c2) {
    for (let dy = 0; dy < h; dy++) {
      const sw = Math.max(1, w - (dy % 2) * 2);
      const ox = (dy % 3 === 1) ? 1 : 0;
      HL(g, x + ox, x + ox + sw - 1, y0 + dy, dy % 2 === 0 ? c1 : c2);
    }
  }
  function fence(g, x0, x1, y, post, rail) {
    HL(g, x0, x1, y + 1, rail);
    HL(g, x0, x1, y + 3, rail);
    for (let x = x0; x <= x1; x += 4) VL(g, x, y, y + 4, post);
  }
  function meadowFg(g, top, mid, dark, flowers) {
    for (let x = 0; x < W; x += 3) {
      const bump = ((x * 7) % 5 === 0) ? 2 : ((x * 3) % 4 === 0) ? 1 : 0;
      if (bump > 0) R(g, x, GY - bump, 3, bump, bump === 2 ? top : mid);
    }
    for (let x = 3; x < W; x += 9) HL(g, x, x + 3, GY + 2 + (x % 2), dark);
    for (let x = 6; x < W; x += 13) HL(g, x, x + 2, GY + 5, top);
    if (flowers && flowers.length) {
      for (let i = 0; i < flowers.length; i++) {
        const [fx, fy, c1, c2] = flowers[i];
        P(g, fx, fy, c1); P(g, fx + 1, fy, c2 || c1); P(g, fx, fy + 1, top);
      }
    }
  }
  function glowHalo(g, cx, cy, r, c) {
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const d2 = dx * dx + dy * dy;
        // 内圈实心暖光、外圈稀疏光点，避免整片棋盘格
        const inner = d2 <= (r * r) / 3;
        const outer = !inner && d2 <= r * r && ((dx * 3 + dy * 5) % 4 === 0);
        if (inner || outer) {
          const nx = cx + dx, ny = cy + dy;
          if (nx >= 0 && nx < W && ny >= 0 && ny < H && g[ny * W + nx] === null) g[ny * W + nx] = c;
        }
      }
    }
  }
  function willow(g, x, base, h, leaf, light, dark, trunk) {
    R(g, x, base - h + 5, 2, h - 3, trunk);
    ELL(g, x + 1, base - h + 4, 8, 4, dark);
    ELL(g, x, base - h + 3, 7, 3, leaf);
    ELL(g, x - 1, base - h + 2, 4, 2, light);
    for (let dx = -6; dx <= 7; dx += 2) {
      const len = 5 + ((Math.abs(dx) * 3) % 6);
      VL(g, x + dx, base - h + 6, Math.min(base - 1, base - h + 6 + len), dx % 4 === 0 ? light : leaf);
    }
  }
  function palm(g, x, base, h, leaf, dark, trunk) {
    for (let i = 0; i < h; i++) {
      const ox = Math.round(Math.sin(i / h * 1.4) * 3);
      R(g, x + ox, base - i, 2, 1, trunk);
    }
    const tx = x + 3, ty = base - h;
    LN(g, tx, ty, tx - 7, ty + 2, leaf); LN(g, tx, ty, tx - 6, ty - 2, dark);
    LN(g, tx, ty, tx + 7, ty + 2, leaf); LN(g, tx, ty, tx + 6, ty - 2, dark);
    LN(g, tx, ty, tx, ty - 4, leaf);
  }
  function nebula(g, bands, stars) {
    for (const [x0, x1, y0, amp, freq, phase, col] of bands) {
      for (let x = x0; x <= x1; x++) {
        const cy = Math.round(y0 + Math.sin((x + phase) / freq) * amp);
        const h = 2 + ((Math.abs(Math.round(Math.cos(x / 11 + phase) * 2))) % 3);
        for (let dy = -h; dy <= h; dy++) {
          const d = Math.abs(dy);
          if (d < h - 1 || ((x + dy) & 1) === 0) P(g, x, cy + dy, col);
        }
      }
    }
    if (stars) for (const [sx, sy, sc] of stars) {
      P(g, sx, sy, sc);
      if ((sx % 3) === 0) { P(g, sx - 1, sy, sc); P(g, sx + 1, sy, sc); P(g, sx, sy - 1, sc); P(g, sx, sy + 1, sc); }
    }
  }
  function fireflies(g, pts, c1, c2) {
    for (let i = 0; i < pts.length; i++) {
      const [x, y] = pts[i];
      P(g, x, y, i % 2 === 0 ? c1 : c2);
    }
  }
  function reeds(g, xs, base, stalk, tip) {
    for (const x of xs) {
      const h = 5 + (x % 4);
      VL(g, x, base - h, base, stalk);
      R(g, x, base - h, 1, 2, tip);
    }
  }
  function sunflowers(g, xs, base, stem, petal, core) {
    for (const x of xs) {
      const h = 5 + (x % 3);
      VL(g, x, base - h + 2, base, stem);
      P(g, x - 1, base - 2, stem);
      P(g, x - 1, base - h, petal); P(g, x + 1, base - h, petal);
      P(g, x, base - h - 1, petal); P(g, x, base - h + 1, petal);
      P(g, x, base - h, core);
    }
  }
  function roseBushes(g, xs, base, dark, leaf, r1, r2) {
    for (const x of xs) {
      ELL(g, x, base - 2, 5, 3, dark);
      ELL(g, x - 1, base - 3, 4, 2, leaf);
      P(g, x - 2, base - 3, r1); P(g, x + 1, base - 4, r2); P(g, x + 2, base - 2, r1);
    }
  }

  // ---- Per-house 4-layer backdrops & foregrounds (38 houses; moganshan keeps raw) ----
  const SCENE_LAYERS = {
    street: {
      back(g, n) {
        const c1 = n ? "#223047" : "#c7dce0", c2 = n ? "#1b273b" : "#b3cdd3", c3 = n ? "#152032" : "#9dbbc4";
        const win = n ? "#ffd97d" : "#eef6f8";
        skyline(g, GY, [[68,14,16,0],[84,12,20,1],[100,16,14,2],[120,18,22,0],[142,14,18,2],[162,16,24,1],[184,18,17,0],[206,20,21,2]], c1, c2, win, n);
        skyline(g, GY, [[54,12,10,0],[74,16,12,0],[96,14,11,0],[114,18,14,0],[138,16,12,0],[194,16,13,0],[214,16,15,0]], c2, c3, n ? "#ffbe55" : null, n);
        if (n) {
          glowHalo(g, 90, 18, 9, "#3d4656");
          glowHalo(g, 90, 18, 5, "#6b6548");
        }
        // distant sidewalk trees
        pineForest(g, [[60,GY,10],[130,GY,11],[200,GY,10]], n ? "#264642" : "#6ca882", n ? "#1c3634" : "#518d69", n ? "#142726" : "#3a6e51", n ? "#2e241d" : "#5f4936");
      },
      front(g, n) {
        // curb, sidewalk tiles, puddle reflections, distant cat silhouette
        HL(g, 0, W - 1, GY - 1, n ? "#3a475e" : "#cfd5dc");
        for (let x = 4; x < W; x += 16) P(g, x, GY + 1, n ? "#232c3d" : "#7e8792");
        // warm streetlamp pool & wet road reflection
        if (n) {
          waterReflect(g, 82, GY + 2, 16, 4, "#6f633e", "#4b4a3d");
          waterReflect(g, 162, GY + 2, 14, 3, "#584c35", "#353f52");
          P(g, 184, GY - 2, "#ffd97d");
        } else {
          HL(g, 80, 98, GY + 2, "#a7b1bc");
        }
        // tiny sidewalk hydrant on left-mid & grass tufts at curb crack
        R(g, 48, GY - 4, 2, 4, n ? "#7d3530" : "#c84c3e"); HL(g, 47, 50, GY - 3, n ? "#9c433c" : "#e26354");
        grassTufts(g, n ? "#2d5242" : "#6fa86f", [22, 66, 136, 206]);
      }
    },
    wall_corner: {
      back(g, n) {
        const c1 = n ? "#243248" : "#cbe0e0", c2 = n ? "#1b2638" : "#b5cfd0";
        mtnLayer(g, 56, W - 1, GY, [[95,28,45],[155,25,50],[215,29,40]], c1);
        skyline(g, GY, [[64,14,14,0],[82,12,18,2],[100,15,12,0],[120,16,16,1],[144,14,13,0],[204,22,18,2]], c2, n ? "#141d2c" : "#9db8bc", n ? "#ffcf70" : "#eef6f6", n);
        pineForest(g, [[58,GY,11],[72,GY,9],[112,GY,12],[138,GY,10],[218,GY,12]], n ? "#284c45" : "#69a67c", n ? "#1d3a36" : "#4f8c63", n ? "#152b28" : "#3a6e4c", n ? "#35271e" : "#6e513a");
        if (n) glowHalo(g, 174, 41, 8, "#5c452c");
      },
      front(g, n) {
        meadowFg(g, n ? "#326348" : "#89be72", n ? "#254d38" : "#70a85b", n ? "#1b3a2a" : "#568c46",
          [[18,45,n?"#7e9670":"#f7dc6f"],[52,44,n?"#a87066":"#f08070"],[96,45,n?"#7e9670":"#f7dc6f"],[128,45,"#f8e48e"]]);
        fence(g, 76, 108, GY - 4, n ? "#4c392a" : "#8b694a", n ? "#634b38" : "#a98461");
        if (n) fireflies(g, [[66,35],[92,38],[124,33],[146,37],[214,34]], "#ffe680", "#9ef0d0");
      }
    },
    pot: {
      back(g, n) {
        mtnLayer(g, 58, W - 1, GY, [[98,24,48],[156,20,58],[216,25,44]], n ? "#21384f" : "#c2e4e1");
        mtnLayer(g, 72, W - 1, GY, [[118,30,44],[182,27,52],[226,32,34]], n ? "#1b3145" : "#a8d8d0");
        treeLine(g, 62, 146, GY, 3, n ? "#244943" : "#6fb384", n ? "#1b3733" : "#56966b");
        pineForest(g, [[84,GY,12],[96,GY,9],[132,GY,13],[216,GY,14],[224,GY,10]], n ? "#2b5548" : "#72b882", n ? "#204238" : "#559a66", n ? "#163029" : "#3e784d", n ? "#3b2a1e" : "#704f36");
      },
      front(g, n) {
        fence(g, 52, 86, GY - 4, n ? "#533d2c" : "#9c744f", n ? "#6c523b" : "#be946b");
        meadowFg(g, n ? "#3a7852" : "#98cf75", n ? "#2b5c3f" : "#7db95e", n ? "#1f4730" : "#5e9a46",
          [[14,45,"#ff9a8b","#fff0a8"],[38,44,"#ffd97d","#fff"],[72,45,"#ff8a7a","#ffe680"],[108,45,"#f8b4d9","#fff"],[142,44,"#ffd97d","#fff"],[206,45,"#ff9a8b","#fff"]]);
        if (n) {
          fireflies(g, [[64,36],[98,32],[122,38],[144,31],[208,35]], "#fff099", "#8af0c8");
        }
      }
    },
    hay_pile: {
      back(g, n) {
        mtnLayer(g, 54, W - 1, GY, [[96,26,52],[160,22,60],[218,26,42]], n ? "#26374b" : "#cde3d6");
        hillBand(g, 48, W - 1, GY, x => 36 + Math.sin(x / 18) * 4, n ? "#2b423a" : "#b8d69a");
        hillBand(g, 68, W - 1, GY, x => 40 + Math.cos(x / 15) * 3, n ? "#354b38" : "#d0c87c");
        pineForest(g, [[76,GY,11],[86,GY,14],[95,GY,10],[124,GY,12],[222,GY,13]], n ? "#2c503e" : "#78ab68", n ? "#213f30" : "#5c8f4f", n ? "#172e23" : "#44703a", n ? "#3c2c1f" : "#78573c");
      },
      front(g, n) {
        // golden wheat stalks across x=10..130
        const st = n ? "#7d6836" : "#d9b34c", ear = n ? "#a88d48" : "#f2cf66";
        for (let x = 12; x < 126; x += 6) {
          const h = 4 + (x % 3);
          VL(g, x, GY - h, GY, st); P(g, x + 1, GY - h, ear); P(g, x, GY - h - 1, ear);
        }
        fence(g, 60, 102, GY - 4, n ? "#5c432c" : "#a3784d", n ? "#78593c" : "#c49664");
        meadowFg(g, n ? "#6b5a2f" : "#d4ba62", n ? "#544624" : "#bda049", n ? "#3d331a" : "#9c8135",
          [[24,45,"#fff3b0"],[68,45,"#ff9a76"],[118,45,"#fff3b0"]]);
        if (n) fireflies(g, [[48,38],[82,34],[116,37],[142,33],[216,36]], "#ffe87a", "#ffc45c");
      }
    },
    moss_rocks: {
      back(g, n) {
        mtnLayer(g, 52, W - 1, GY, [[92,20,48],[146,16,56],[206,21,48]], n ? "#1e344a" : "#bddfd9");
        mtnLayer(g, 68, W - 1, GY, [[110,27,46],[172,24,52],[222,28,36]], n ? "#192d40" : "#9ecfc8");
        lakeShimmer(g, 56, 229, 39, 7, n ? "#1b4459" : "#87cbd1", n ? "#2d657e" : "#b9ebe8", n ? "#60a6b8" : "#eefdff");
        pineForest(g, [[70,40,10],[80,41,13],[90,41,9],[114,42,14],[124,42,11],[216,44,13],[225,44,10]], n ? "#224a42" : "#5da37b", n ? "#183832" : "#448662", n ? "#112824" : "#30684a", n ? "#30241b" : "#5c4432");
      },
      front(g, n) {
        reeds(g, [18, 22, 46, 50, 54, 102, 106, 214, 218], GY, n ? "#2b5c49" : "#539464", n ? "#4c3828" : "#8c6542");
        if (n) {
          fireflies(g, [[64,34],[88,37],[112,32],[146,35],[162,30],[194,32],[214,36]], "#96ffe0", "#ffe88a");
        } else {
          for (let x = 10; x < 120; x += 22) HL(g, x, x + 7, GY + 2, "#c6f2ef");
        }
      }
    },
    giant_mushroom: {
      back(g, n) {
        mtnLayer(g, 56, W - 1, GY, [[100,22,52],[162,18,58],[218,24,42]], n ? "#22344d" : "#c0e2dc");
        mtnLayer(g, 74, W - 1, GY, [[122,29,48],[188,26,50]], n ? "#1b2e42" : "#a1d2c7");
        treeLine(g, 58, 138, GY, 7, n ? "#234a41" : "#64a67a", n ? "#193630" : "#4a875f");
        pineForest(g, [[74,GY,13],[86,GY,16],[98,GY,11],[116,GY,14],[130,GY,12],[222,GY,15]], n ? "#285449" : "#66b07c", n ? "#1d4037" : "#4a9160", n ? "#142e28" : "#347047", n ? "#3a291d" : "#6e4e35");
      },
      front(g, n) {
        // baby glowing mushrooms along forest floor
        const cap = n ? "#d94e5a" : "#e85448", dot = "#fff8e8", stem = n ? "#9ea69c" : "#f2ead8";
        for (const [mx, my] of [[34,45],[64,45],[104,45],[204,45]]) {
          R(g, mx, my - 1, 2, 2, stem); HL(g, mx - 1, mx + 2, my - 2, cap); P(g, mx, my - 2, dot);
        }
        meadowFg(g, n ? "#346e4b" : "#89c46e", n ? "#255238" : "#6ea856", n ? "#1a3c29" : "#51883e",
          [[16,45,"#ffd97d"],[52,45,"#f8a5c2"],[92,45,"#a8e6cf"],[124,45,"#ffd97d"]]);
        if (n) fireflies(g, [[58,34],[88,29],[114,35],[138,27],[188,22],[210,33]], "#88ffe8", "#ffe680");
      }
    },
    bamboo_basket: {
      back(g, n) {
        mtnLayer(g, 54, W - 1, GY, [[96,21,50],[152,17,58],[212,22,46]], n ? "#1e3748" : "#c1e3dc");
        mtnLayer(g, 72, W - 1, GY, [[116,28,46],[178,25,52]], n ? "#19303e" : "#a3d4c8");
        for (const [bx, top] of [[72,18],[78,14],[84,20],[94,16],[100,21],[110,15],[198,17],[206,14],[220,16]]) {
          bamboo(g, bx, top, n ? "#265744" : "#5fa370", n ? "#38785d" : "#83c48e", n ? "#1a3d30" : "#447c52");
        }
      },
      front(g, n) {
        meadowFg(g, n ? "#336b4b" : "#8bc470", n ? "#245238" : "#6fa957", n ? "#193b28" : "#528a3f",
          [[20,45,"#f8e48e"],[66,45,"#ff9a8b"],[108,45,"#fff3b0"],[206,45,"#f8e48e"]]);
        // stepping stones
        for (const sx of [136, 144, 152, 160]) HL(g, sx, sx + 4, GY + 2, n ? "#4c5c64" : "#cfd6d2");
        if (n) {
          fireflies(g, [[64,34],[88,28],[114,35],[204,31]], "#ffe880", "#8ef2c8");
        }
      }
    },
    cardboard: {
      back(g, n) {
        const c1 = n ? "#223045" : "#c7dce0", c2 = n ? "#1a2638" : "#b1cbd1";
        skyline(g, GY, [[62,16,18,0],[82,14,22,2],[100,18,16,0],[122,16,24,1],[144,18,19,0],[198,16,20,2],[216,14,17,0]], c1, c2, n ? "#ffd97d" : "#eef6f8", n);
        skyline(g, GY, [[50,14,11,0],[74,16,13,0],[96,14,12,0],[116,18,15,0],[138,14,11,0]], c2, n ? "#131c2b" : "#99b7bf", n ? "#ffae52" : null, n);
        lamp(g, 112, n ? "#4e4438" : "#4a4642", n ? "#ffe07a" : "#ffea9e", n ? "#8c7442" : null);
        if (n) glowHalo(g, 112, 18, 8, "#524c38");
      },
      front(g, n) {
        // crates, street curb, warm night pool
        R(g, 76, GY - 5, 8, 5, n ? "#5c422c" : "#a87a4f"); HL(g, 76, 83, GY - 3, n ? "#422e1f" : "#875f3b");
        R(g, 85, GY - 3, 6, 3, n ? "#4c3624" : "#946841");
        HL(g, 0, W - 1, GY - 1, n ? "#3b475a" : "#cbd2d9");
        if (n) {
          waterReflect(g, 104, GY + 2, 16, 4, "#6f623d", "#3c4354");
          waterReflect(g, 184, GY + 2, 10, 3, "#5e4e34", "#313b4d");
        }
        grassTufts(g, n ? "#2d5242" : "#6ea36a", [28, 66, 98, 132, 214]);
      }
    },
    wood_crate: {
      back(g, n) {
        const c1 = n ? "#233044" : "#cadde0", c2 = n ? "#1b2638" : "#b3cbd0";
        skyline(g, GY, [[66,18,18,0],[88,14,24,1],[106,16,15,2],[128,16,20,0],[204,20,22,2]], c1, c2, n ? "#ffd26a" : "#eef6f6", n);
        // distant tower crane silhouette on left-mid
        const cr = n ? "#3f4f66" : "#8aa0ad";
        VL(g, 92, 13, GY, cr); VL(g, 94, 13, GY, cr); HL(g, 78, 114, 15, cr); LN(g, 93, 12, 112, 15, cr); VL(g, 108, 16, 25, cr);
        pineForest(g, [[60,GY,10],[122,GY,11],[216,GY,12]], n ? "#264840" : "#659e78", n ? "#1c3731" : "#4c8360", n ? "#142723" : "#386649", n ? "#34271e" : "#6a4f38");
      },
      front(g, n) {
        // orange safety cones & stacked planks
        for (const cx of [74, 106, 216]) {
          R(g, cx, GY - 3, 3, 3, n ? "#b84e24" : "#f06a2b"); HL(g, cx, cx + 2, GY - 2, "#fff3d6");
        }
        R(g, 42, GY - 2, 14, 2, n ? "#5c422c" : "#b58453"); HL(g, 42, 55, GY - 1, n ? "#422f1e" : "#8f633a");
        grassTufts(g, n ? "#315442" : "#73a668", [18, 64, 116, 206]);
      }
    },
    canvas_tent: {
      back(g, n) {
        // Alpine Moganshan-like 3-layer peaks!
        mtnLayer(g, 52, W - 1, GY, [[88,16,48],[140,12,56],[198,17,52]], n ? "#1f344c" : "#bfe3e2");
        mtnLayer(g, 66, W - 1, GY, [[106,24,44],[164,21,50],[218,25,38]], n ? "#1a2e42" : "#a3d6d2");
        mtnLayer(g, 80, W - 1, GY, [[124,32,42],[188,30,48]], n ? "#162939" : "#85c4be");
        lakeShimmer(g, 68, 134, 40, 6, n ? "#1c4359" : "#89ced4", n ? "#2d6480" : "#bceee9", n ? "#64a9bd" : "#f2ffff");
        pineForest(g, [[66,GY,14],[76,GY,18],[86,GY,12],[102,GY,15],[112,GY,11],[126,GY,16],[220,GY,16],[227,GY,12]], n ? "#204a42" : "#5ea67a", n ? "#173832" : "#448a61", n ? "#102824" : "#2f6b49", n ? "#32241a" : "#614732");
      },
      front(g, n) {
        // campfire with warm glow to left of tent
        R(g, 132, GY - 1, 5, 1, n ? "#4c3222" : "#6e4b32");
        P(g, 134, GY - 2, "#ff7a2b"); P(g, 134, GY - 3, "#ffd24a"); P(g, 135, GY - 2, "#ffae34");
        if (n) {
          glowHalo(g, 134, GY - 3, 9, "#6e4b28");
          fireflies(g, [[70,34],[94,31],[118,36],[142,26],[214,32]], "#ffe67a", "#9ef5d4");
        }
        meadowFg(g, n ? "#346e4b" : "#8ec670", n ? "#265339" : "#72aa58", n ? "#1b3d2a" : "#558c40",
          [[24,45,"#ffd97d"],[58,45,"#fff"],[96,45,"#ff9a8b"],[210,45,"#ffd97d"]]);
      }
    },
    vintage_van: {
      back(g, n) {
        mtnLayer(g, 50, W - 1, GY, [[90,19,50],[150,15,58],[210,20,48]], n ? "#1e344b" : "#c0e3e2");
        mtnLayer(g, 68, W - 1, GY, [[112,26,46],[176,24,52]], n ? "#192e42" : "#a1d5d1");
        lakeShimmer(g, 58, 229, 39, 7, n ? "#1b445c" : "#84cad4", n ? "#2e6582" : "#b8ecea", n ? "#68acc2" : "#f0ffff");
        pineForest(g, [[66,40,12],[76,41,15],[88,41,11],[106,42,13],[210,43,15],[220,43,12]], n ? "#224c44" : "#60a87c", n ? "#183933" : "#468c63", n ? "#112925" : "#316d4b", n ? "#34251c" : "#634834");
      },
      front(g, n) {
        // dashed highway line & headlight beam at night
        for (let x = 6; x < W; x += 10) HL(g, x, x + 4, GY + 3, n ? "#7d8aa0" : "#eef2f4");
        if (n) {
          // warm headlight cone ahead of van
          for (let i = 0; i < 16; i++) HL(g, 196 + i, 196 + i, GY - 4 - (i >> 2), "#8c804c");
        }
        grassTufts(g, n ? "#2d5946" : "#6eb074", [16, 44, 74, 108, 214]);
      }
    },
    bamboo_pavilion: {
      back(g, n) {
        mtnLayer(g, 50, W - 1, GY, [[88,18,50],[146,14,58],[208,19,48]], n ? "#1c3548" : "#bfe3dd");
        mtnLayer(g, 68, W - 1, GY, [[108,26,46],[172,23,54]], n ? "#172d3d" : "#9fd3c8");
        for (const [bx, top] of [[68,17],[74,13],[80,19],[88,15],[96,18],[104,13],[112,17],[198,16],[206,12],[214,15],[222,13]]) {
          bamboo(g, bx, top, n ? "#255744" : "#5ba36e", n ? "#38785d" : "#7ec48c", n ? "#183d30" : "#407c50");
        }
      },
      front(g, n) {
        // emerald stream reflections, lotus pads & blossoms, stone lantern
        for (const lx of [34, 62, 92, 122, 206]) {
          HL(g, lx, lx + 5, GY + 2, n ? "#205446" : "#52a375");
          if (lx % 2 === 0) P(g, lx + 2, GY + 1, n ? "#c96f8a" : "#ff9bb8");
        }
        if (n) {
          waterReflect(g, 152, GY + 2, 10, 4, "#c95b45", "#6e4234");
          waterReflect(g, 182, GY + 2, 10, 4, "#c95b45", "#6e4234");
          waterReflect(g, 166, GY + 2, 12, 4, "#d9b05a", "#6e623d");
          fireflies(g, [[66,33],[94,29],[116,35],[208,30]], "#9ef5d4", "#ffe880");
        } else {
          for (let x = 14; x < W - 10; x += 20) HL(g, x, x + 7, GY + 3, "#c6f2ef");
        }
        reeds(g, [14, 18, 48, 52, 108, 112], GY, n ? "#275744" : "#4f9462", n ? "#4c3828" : "#8c6542");
      }
    },
    treehole: {
      back(g, n) {
        mtnLayer(g, 52, W - 1, GY, [[92,19,50],[150,15,58],[212,20,46]], n ? "#1f3649" : "#c0e3dc");
        mtnLayer(g, 68, W - 1, GY, [[112,27,46],[176,24,52]], n ? "#19303f" : "#a1d4c6");
        treeLine(g, 56, 134, GY, 11, n ? "#244e40" : "#68b07b", n ? "#1a3a30" : "#4d9160");
        pineForest(g, [[72,GY,13],[84,GY,16],[96,GY,12],[110,GY,15],[214,GY,14],[223,GY,11]], n ? "#275645" : "#6ab57d", n ? "#1c4134" : "#4d9661", n ? "#132e25" : "#377449", n ? "#3b2a1e" : "#6e4e35");
      },
      front(g, n) {
        fence(g, 64, 104, GY - 4, n ? "#533c2a" : "#99714b", n ? "#6e513a" : "#bd9268");
        meadowFg(g, n ? "#36754d" : "#94cc72", n ? "#27593b" : "#77b25a", n ? "#1c432c" : "#5a9243",
          [[18,45,"#ffd97d"],[48,45,"#ff9a8b"],[82,45,"#fff3b0"],[118,45,"#f8a5c2"],[208,45,"#ffd97d"]]);
        if (n) {
          fireflies(g, [[60,34],[88,28],[114,35],[134,26],[206,31],[218,36]], "#ffe87a", "#8ef5cf");
        }
      }
    },
    sunflower_glasshouse: {
      back(g, n) {
        mtnLayer(g, 52, W - 1, GY, [[94,21,52],[156,17,60],[216,22,44]], n ? "#1f354a" : "#c4e4de");
        hillBand(g, 46, W - 1, GY, x => 36 + Math.sin(x / 19) * 3, n ? "#24483d" : "#a8d69a");
        pineForest(g, [[68,GY,13],[78,GY,16],[88,GY,11],[106,GY,14],[222,GY,14]], n ? "#255040" : "#67ab72", n ? "#1b3d31" : "#4d8e58", n ? "#132c23" : "#376d40", n ? "#38291d" : "#6e4e35");
      },
      front(g, n) {
        // lush field of sunflowers spanning x=14..128 & right edge!
        sunflowers(g, [18, 28, 38, 52, 62, 72, 82, 92, 102, 114, 122, 222], GY, n ? "#2d6040" : "#4e9450", n ? "#d9a932" : "#ffd23f", n ? "#5c3618" : "#7a4419");
        fence(g, 44, 96, GY - 4, n ? "#8b98a3" : "#f4f7f5", n ? "#6c7a85" : "#dce5e2");
        if (n) {
          fireflies(g, [[56,35],[86,32],[112,36],[214,34]], "#ffe87a", "#fff6b0");
        }
      }
    },
    windmill_mill: {
      back(g, n) {
        mtnLayer(g, 50, W - 1, GY, [[90,19,50],[150,15,58],[212,20,46]], n ? "#1e344b" : "#c0e4e2");
        mtnLayer(g, 70, W - 1, GY, [[114,27,46],[178,24,52]], n ? "#192f43" : "#a2d5d0");
        pineForest(g, [[66,GY,12],[76,GY,15],[86,GY,11],[104,GY,13],[116,GY,10],[222,GY,13]], n ? "#234c43" : "#61a87b", n ? "#193a33" : "#478b62", n ? "#122a25" : "#326d4a", n ? "#36271d" : "#694c36");
        // tiny distant sailboat on the lake
        VL(g, 96, 38, 44, n ? "#6c7d91" : "#ffffff"); TRI(g, 98, 39, 4, 2, n ? "#9cb0c4" : "#ffffff"); HL(g, 93, 100, 44, n ? "#4d3828" : "#8c6142");
      },
      front(g, n) {
        reeds(g, [18, 22, 46, 50, 74, 78, 118, 122], GY, n ? "#285947" : "#519665", n ? "#4c3828" : "#8c6542");
        if (n) {
          waterReflect(g, 152, GY + 2, 14, 4, "#c9a453", "#58563c");
          waterReflect(g, 188, GY + 2, 12, 4, "#c9a453", "#58563c");
        } else {
          for (let x = 12; x < W - 12; x += 18) HL(g, x, x + 7, GY + 2 + (x % 2), "#c8f2f0");
        }
      }
    },
    regent_intl: {
      back(g, n) {
        // Qianjiang Century City skyline + Big Lotus silhouette + Qiantang River
        const c1 = n ? "#222446" : "#d0cde6", c2 = n ? "#1a1c38" : "#bab6d9";
        skyline(g, GY, [[62,14,19,1],[80,12,24,0],[96,16,17,2],[118,14,22,1],[198,16,25,1],[216,14,20,0]], c1, c2, n ? "#6be0ff" : "#f4f2ff", n);
        // iconic Big Lotus stadium dome silhouette at x=76..106
        ELL(g, 90, GY - 2, 14, 6, n ? "#2d3560" : "#b2b8dc");
        for (let dx = -10; dx <= 10; dx += 4) VL(g, 90 + dx, GY - 7, GY - 1, n ? "#5ce0ff" : "#e6e8f8");
        if (n) {
          glowHalo(g, 90, GY - 5, 8, "#30486e");
          glowHalo(g, 162, 26, 10, "#46306e");
        }
      },
      front(g, n) {
        // Qiantang River promenade & neon water reflections
        HL(g, 0, W - 1, GY, n ? "#3b486b" : "#9aa8c4");
        if (n) {
          waterReflect(g, 82, GY + 2, 16, 4, "#5ce0ff", "#344878");
          waterReflect(g, 148, GY + 2, 26, 5, "#ff72c6", "#5ce0ff");
          waterReflect(g, 198, GY + 2, 18, 4, "#ffd97d", "#483878");
        } else {
          for (let x = 14; x < W - 10; x += 19) HL(g, x, x + 8, GY + 3, "#e4e8f8");
        }
      }
    },
    heanju: {
      back(g, n) {
        mtnLayer(g, 52, W - 1, GY, [[92,23,52],[152,19,58],[214,24,44]], n ? "#20334a" : "#c6e1de");
        skyline(g, GY, [[64,16,15,2],[84,18,19,0],[108,16,16,2],[130,14,14,0],[212,18,17,2]], n ? "#24354d" : "#b4cfd0", n ? "#1b283b" : "#9ebbc0", n ? "#ffd97d" : "#eef6f6", n);
        pineForest(g, [[58,GY,11],[76,GY,10],[104,GY,12],[126,GY,11],[218,GY,13]], n ? "#254c42" : "#64a87a", n ? "#1b3a32" : "#4b8c60", n ? "#132924" : "#366d48", n ? "#34261d" : "#664a35");
        lamp(g, 100, n ? "#4c4338" : "#4a4642", n ? "#ffe07a" : "#ffea9e", n ? "#8c7442" : null);
      },
      front(g, n) {
        // community hedges, sidewalk, warm night lamp & window pools
        for (const hx of [28, 56, 86, 118, 214]) {
          ELL(g, hx, GY - 1, 6, 2, n ? "#1f4739" : "#569666");
          ELL(g, hx - 1, GY - 2, 4, 1, n ? "#2e614e" : "#74b882");
        }
        if (n) {
          glowHalo(g, 100, 18, 7, "#524c38");
          waterReflect(g, 92, GY + 2, 16, 3, "#6b5f3d", "#343e52");
          fireflies(g, [[66,38],[116,36],[210,35]], "#ffe87a", "#fff2a8");
        }
      }
    },
    xixi_beiyuan: {
      back(g, n) {
        mtnLayer(g, 50, W - 1, GY, [[88,18,52],[148,14,60],[210,19,48]], n ? "#1d3449" : "#bfe3de");
        mtnLayer(g, 68, W - 1, GY, [[110,26,48],[176,23,54]], n ? "#182e40" : "#9fd3c9");
        willow(g, 76, GY, 18, n ? "#2c614c" : "#6fb57d", n ? "#3f7d63" : "#92d198", n ? "#1d4536" : "#4f9460", n ? "#3b2c20" : "#6e513a");
        pineForest(g, [[96,GY,13],[106,GY,16],[116,GY,11],[216,GY,15],[224,GY,12]], n ? "#224d43" : "#5da678", n ? "#183a32" : "#448a5f", n ? "#112924" : "#2f6b48", n ? "#33251c" : "#614732");
        // white egrets gliding over Xixi wetlands
        for (const [ex, ey] of [[86,16],[94,13],[102,17]]) { P(g, ex - 1, ey, "#fff"); P(g, ex, ey + 1, "#fff"); P(g, ex + 1, ey, "#fff"); }
      },
      front(g, n) {
        reeds(g, [14, 18, 22, 46, 50, 88, 92, 114, 118, 214, 218], GY, n ? "#2a5d4a" : "#539967", n ? "#4c3828" : "#8c6542");
        if (n) {
          waterReflect(g, 152, GY + 2, 24, 4, "#c9a453", "#4e5642");
          fireflies(g, [[64,35],[92,31],[118,36],[212,33]], "#9ef5d4", "#ffe880");
        } else {
          for (let x = 12; x < W - 10; x += 18) HL(g, x, x + 8, GY + 2 + (x % 2), "#c6f2ef");
        }
      }
    },
    xixi: {
      back(g, n) {
        mtnLayer(g, 48, W - 1, GY, [[86,17,52],[144,13,60],[208,18,48]], n ? "#1c3348" : "#bde2dc");
        mtnLayer(g, 66, W - 1, GY, [[106,25,48],[172,22,54]], n ? "#172d3e" : "#9ed2c8");
        willow(g, 74, GY, 19, n ? "#2b604b" : "#6db37b", n ? "#3f7d63" : "#91d096", n ? "#1c4435" : "#4d915e", n ? "#3a2b1f" : "#6b4f38");
        pineForest(g, [[94,GY,12],[104,GY,15],[114,GY,11],[218,GY,14]], n ? "#214b41" : "#5ca376", n ? "#173931" : "#43875d", n ? "#102823" : "#2f6846", n ? "#32241b" : "#5f4531");
      },
      front(g, n) {
        // koi lotus pond across x=12..224
        for (const lx of [22, 48, 78, 108, 134, 206]) {
          HL(g, lx, lx + 6, GY + 2, n ? "#205446" : "#50a173");
          P(g, lx + 3, GY + 1, n ? "#d47692" : "#ff9ebd");
        }
        // tiny orange koi in pond
        HL(g, 64, 66, GY + 4, "#ff8a4c"); HL(g, 118, 120, GY + 3, "#ff7242");
        if (n) {
          waterReflect(g, 160, GY + 2, 26, 5, "#d4b05c", "#525842");
          fireflies(g, [[66,34],[96,29],[124,35],[210,32]], "#ffe880", "#9ef5d4");
        } else {
          for (let x = 10; x < W - 10; x += 20) HL(g, x, x + 7, GY + 4, "#c8f2f0");
        }
      }
    },
    wulin_yihao: {
      back(g, n) {
        // Grand Canal & Wulin CBD luxury black-gold skyline
        const c1 = n ? "#1f2338" : "#cccce2", c2 = n ? "#16192a" : "#b5b6d4";
        skyline(g, GY, [[60,14,20,1],[78,16,25,2],[98,14,18,0],[116,16,23,1],[204,18,24,1]], c1, c2, n ? "#ffd97d" : "#f4f3ff", n);
        if (n) {
          // subtle celebratory gold firework sparks in upper right
          for (const [fx, fy] of [[86,10],[126,9]]) {
            P(g, fx, fy, "#fff4b8"); P(g, fx - 2, fy - 1, "#ffd24a"); P(g, fx + 2, fy - 1, "#ffd24a");
            P(g, fx - 2, fy + 1, "#ff9e4a"); P(g, fx + 2, fy + 1, "#ff9e4a"); P(g, fx, fy - 2, "#ffe680");
          }
        }
      },
      front(g, n) {
        HL(g, 0, W - 1, GY, n ? "#3d4660" : "#9ba6bf");
        if (n) {
          waterReflect(g, 78, GY + 2, 16, 4, "#ffd26a", "#3d425c");
          waterReflect(g, 146, GY + 2, 34, 5, "#ffcf66", "#5c4d3c");
          waterReflect(g, 202, GY + 2, 16, 4, "#6be0ff", "#344468");
        } else {
          for (let x = 14; x < W - 10; x += 18) HL(g, x, x + 7, GY + 3, "#e4e6f6");
        }
      }
    },
    yunqi_rose: {
      back(g, n) {
        mtnLayer(g, 50, W - 1, GY, [[88,18,52],[148,14,60],[210,19,48]], n ? "#1e3449" : "#c1e3de");
        mtnLayer(g, 68, W - 1, GY, [[110,26,46],[176,23,52]], n ? "#192f41" : "#a3d4c9");
        // French cypress trees flanking manor
        pineForest(g, [[66,GY,15],[74,GY,18],[82,GY,14],[106,GY,16],[114,GY,13],[218,GY,17],[225,GY,14]], n ? "#224d40" : "#5ca372", n ? "#183b31" : "#43875a", n ? "#112a23" : "#2f6943", n ? "#36271d" : "#6b4d36");
      },
      front(g, n) {
        // lush blooming rose garden hedges across x=14..224
        roseBushes(g, [20, 42, 66, 92, 118, 214], GY, n ? "#1d4536" : "#468a58", n ? "#2c614b" : "#65ad75", n ? "#c94a6a" : "#f25c7c", n ? "#e88aa8" : "#ffa8c2");
        fence(g, 50, 108, GY - 4, n ? "#8c96a0" : "#f6f5f0", n ? "#6e7882" : "#dfdcdb");
        if (n) {
          fireflies(g, [[58,34],[88,30],[114,35],[212,32]], "#ffe880", "#ffb8d0");
        }
      }
    },
    jiangnanli: {
      back(g, n) {
        // Classical ink-wash 3-layer Jiangnan hills
        mtnLayer(g, 48, W - 1, GY, [[86,17,52],[146,13,60],[208,18,48]], n ? "#1c3347" : "#c0e1dc");
        mtnLayer(g, 66, W - 1, GY, [[108,25,48],[174,22,52]], n ? "#172d3e" : "#a1d1c8");
        willow(g, 76, GY, 18, n ? "#2a5e4a" : "#6bb07a", n ? "#3d7a61" : "#8ece95", n ? "#1b4234" : "#4b8e5d", n ? "#3a2b1f" : "#6b4f38");
        // red maple accent tree on left-mid
        roundTree(g, 102, GY, 6, n ? "#9c3a3a" : "#de5649", n ? "#6e2626" : "#b83d32", n ? "#3a281e" : "#694834");
        pineForest(g, [[116,GY,13],[220,GY,14]], n ? "#214b41" : "#5ca376", n ? "#173931" : "#43875d", n ? "#102823" : "#2f6846", n ? "#32241b" : "#5f4531");
      },
      front(g, n) {
        // white-wall black-tile garden wall on left & koi pond shimmer
        R(g, 18, GY - 6, 42, 6, n ? "#5c6670" : "#eef2f0");
        HL(g, 17, 60, GY - 7, n ? "#2b323b" : "#434c54");
        CIRC(g, 39, GY - 3, 2, n ? "#1c3347" : "#c0e1dc"); // tiny moon gate
        for (const lx of [72, 98, 124]) { HL(g, lx, lx + 5, GY + 2, n ? "#205446" : "#52a375"); P(g, lx + 2, GY + 1, "#ff9ebd"); }
        if (n) {
          waterReflect(g, 162, GY + 2, 20, 4, "#d46a4a", "#6e4638");
          fireflies(g, [[66,34],[94,28],[120,35],[214,32]], "#ffe680", "#ff9e7a");
        }
      }
    },
    obsidian_fortress: {
      back(g, n) {
        // 3-layer jagged volcanic peaks + distant glowing caldera
        mtnLayer(g, 48, W - 1, GY, [[82,15,44],[130,11,50],[188,14,48],[222,18,32]], n ? "#241624" : "#5c424b");
        mtnLayer(g, 64, W - 1, GY, [[102,22,42],[158,19,48],[212,23,36]], n ? "#190e1a" : "#452f38");
        // glowing magma fissures down distant volcano
        LN(g, 130, 13, 124, 28, "#ff6b26"); LN(g, 130, 13, 135, 25, "#ffae34");
        LN(g, 82, 17, 86, 30, "#ff5722");
        if (n) glowHalo(g, 130, 13, 8, "#5e2418");
      },
      front(g, n) {
        // molten lava river across x=0..230 & rising bright embers
        for (let x = 6; x < W - 8; x += 18) {
          HL(g, x, x + 9, GY + 3, "#ff5722"); HL(g, x + 2, x + 6, GY + 3, "#ffd24a");
        }
        fireflies(g, [[34,36],[58,28],[78,32],[96,22],[118,26],[138,18],[162,15],[196,20],[218,28]], "#ffae34", "#ff5722");
      }
    },
    atlantis: {
      back(g, n) {
        // deep ocean trench silhouettes + sunlit shafts from surface
        mtnLayer(g, 48, W - 1, GY, [[86,20,50],[146,16,58],[210,21,46]], n ? "#0c2842" : "#7cc6dc");
        mtnLayer(g, 68, W - 1, GY, [[110,28,46],[178,25,52]], n ? "#081f36" : "#5fb2ce");
        if (!n) {
          // diagonal sunbeams piercing ocean surface
          for (const sx of [78, 114, 152]) LN(g, sx, 0, sx - 14, 34, "#dff9ff");
        }
        // swaying kelp stalks across x=24..224
        for (const [kx, kh] of [[28,16],[34,12],[64,18],[70,14],[96,17],[102,13],[216,18],[222,14]]) {
          for (let i = 0; i < kh; i++) P(g, kx + ((i >> 2) % 2), GY - i, n ? "#1b6b63" : "#3a9e8c");
        }
      },
      front(g, n) {
        // glowing coral clusters & rising bubble streams
        for (const [cx, col] of [[20,"#ff7aa2"],[48,"#ffae52"],[82,"#9e7aff"],[114,"#ff7aa2"],[208,"#5ce0ff"]]) {
          R(g, cx, GY - 3, 2, 3, col); P(g, cx - 1, GY - 2, col); P(g, cx + 2, GY - 4, col);
        }
        fireflies(g, [[30,28],[32,18],[68,24],[100,20],[138,16],[196,18],[218,24]], n ? "#8ef6ff" : "#ffffff", n ? "#4ad8f0" : "#c8f6ff");
      }
    },
    sky_castle: {
      back(g, n) {
        // lush multi-layer cloud sea across x=0..230
        cloudBank(g, [[22,48,24,6],[66,46,28,7],[116,47,30,7],[168,48,32,6],[214,46,24,7]],
          n ? "#4b6285" : "#ffffff", n ? "#354969" : "#e3f2f8", n ? "#243550" : "#c4e0ee");
        // distant floating mini-island with waterfall on left-mid
        ELL(g, 82, 33, 10, 3, n ? "#2b594b" : "#6db87e");
        TRI_DOWN(g, 82, 35, 6, 8, n ? "#3e3b4a" : "#8c7d6e");
        VL(g, 84, 35, 45, n ? "#5cb6e6" : "#a8eeff");
      },
      front(g, n) {
        // foreground fluffy clouds & drifting feathers/stars
        cloudBank(g, [[12,52,18,4],[54,51,20,4],[102,52,22,4],[196,52,22,4]],
          n ? "#587299" : "#ffffff", n ? "#3f5678" : "#e9f6fb", n ? "#2b3e5c" : "#cfe6f2");
        fireflies(g, [[44,34],[74,24],[106,22],[132,16],[214,22]], n ? "#ffe880" : "#ffffff", n ? "#8ef2ff" : "#fff4b8");
      }
    },
    aurora_ice_palace: {
      back(g, n) {
        // 3-layer jagged crystalline arctic mountains
        mtnLayer(g, 48, W - 1, GY, [[84,15,44],[136,11,52],[196,15,48]], n ? "#1e3a59" : "#bfe6f5");
        mtnLayer(g, 66, W - 1, GY, [[106,23,44],[168,20,50],[220,24,34]], n ? "#17304d" : "#9bd4ee");
        // soft feathered vertical aurora curtains
        const a1 = n ? "#3be6be" : "#a8f2e0", a2 = n ? "#5c88ff" : "#c0dcff", a3 = n ? "#286e8a" : "#d0f6ee";
        for (let x = 64; x < 226; x += 2) {
          const y0 = 4 + Math.round(Math.sin(x / 18) * 3);
          const len = 8 + ((x * 3) % 6);
          const col = (x % 6 === 0) ? a1 : (x % 4 === 0) ? a2 : a3;
          for (let dy = 0; dy < len; dy++) {
            if (dy > 1 && dy < len - 2) P(g, x, y0 + dy, col);
            else if (((x + dy) & 1) === 0) P(g, x, y0 + dy, col);
          }
        }
        pineForest(g, [[66,GY,12],[76,GY,15],[86,GY,11],[104,GY,13],[222,GY,14]], n ? "#689cb8" : "#eefaff", n ? "#34607d" : "#9ecce0", n ? "#1f425c" : "#6ea3be", n ? "#2b3848" : "#5a6e7d");
      },
      front(g, n) {
        // snow drifts & icy mirror reflections
        hillBand(g, 0, 108, H - 1, x => GY + 1 + Math.sin(x / 14) * 1.5, n ? "#2e5170" : "#e8f8ff");
        if (n) {
          waterReflect(g, 152, GY + 2, 26, 4, "#6be8d6", "#3d5e94");
          fireflies(g, [[48,36],[82,30],[116,34],[210,30]], "#8efaff", "#ffffff");
        } else {
          for (let x = 16; x < W - 10; x += 18) HL(g, x, x + 7, GY + 3, "#ffffff");
        }
      }
    },
    hanging_gardens: {
      back(g, n) {
        mtnLayer(g, 50, W - 1, GY, [[88,18,50],[148,14,58],[212,19,46]], n ? "#21364c" : "#c6e3dc");
        mtnLayer(g, 68, W - 1, GY, [[110,26,46],[178,23,52]], n ? "#1b2e40" : "#a8d4c6");
        palm(g, 74, GY, 18, n ? "#2d664c" : "#5ea868", n ? "#1d4735" : "#40854b", n ? "#543d28" : "#946c44");
        palm(g, 100, GY, 15, n ? "#2d664c" : "#5ea868", n ? "#1d4735" : "#40854b", n ? "#543d28" : "#946c44");
        palm(g, 216, GY, 17, n ? "#2d664c" : "#5ea868", n ? "#1d4735" : "#40854b", n ? "#543d28" : "#946c44");
      },
      front(g, n) {
        // oasis pool & golden butterflies / braziers
        lakeShimmer(g, 18, 126, GY + 1, 5, n ? "#1a4b63" : "#6cc6d9", n ? "#2f7894" : "#aeeef5", n ? "#8ef2ff" : "#ffffff");
        roseBushes(g, [38, 66, 94, 122, 216], GY, n ? "#1e4a38" : "#468c58", n ? "#2e694f" : "#68b076", "#ffd24a", "#ff8ab0");
        fireflies(g, [[56,34],[88,28],[116,32],[138,24],[212,28]], "#ffe87a", "#ffd24a");
      }
    },
    lunar_base: {
      back(g, n) {
        // layered lunar crater mountain ridges
        mtnLayer(g, 46, W - 1, GY, [[82,22,48],[138,18,56],[200,21,48]], n ? "#252c40" : "#9da9bd");
        mtnLayer(g, 64, W - 1, GY, [[104,29,44],[168,27,50],[220,30,36]], n ? "#1b2133" : "#8390a6");
        // subtle starry deep-space nebula band
        if (n) nebula(g, [[66,226,10,3,20,0,"#222c52"],[80,220,16,3,18,5,"#2a2452"]], [[90,8,"#fff"],[150,7,"#8ef2ff"],[212,9,"#ffe880"]]);
      },
      front(g, n) {
        // lunar craters, rover wheel tracks & glowing blue dome accents
        for (const [cx, rx] of [[24,6],[58,8],[98,7],[214,6]]) {
          ELL(g, cx, GY + 3, rx, 2, n ? "#2f374a" : "#7c8596");
          HL(g, cx - rx + 2, cx + rx - 2, GY + 2, n ? "#4c566e" : "#b8c0ce");
        }
        for (let x = 74; x < 140; x += 4) P(g, x, GY + 1, n ? "#3a4459" : "#7a8394");
      }
    },
    rocket: {
      back(g, n) {
        mtnLayer(g, 48, W - 1, GY, [[86,23,50],[146,19,56],[210,22,46]], n ? "#1f2740" : "#9cb0c8");
        mtnLayer(g, 68, W - 1, GY, [[110,30,46],[176,28,50]], n ? "#171d32" : "#8398b3");
        // distant tracking radar dish & floodlight tower on left-mid
        VL(g, 82, 28, GY, n ? "#4f5e7a" : "#6c7e96");
        CIRC(g, 82, 27, 3, n ? "#8ca0bd" : "#dce6f2");
        VL(g, 108, 22, GY, n ? "#4f5e7a" : "#6c7e96");
        HL(g, 105, 111, 22, "#ffe87a");
        if (n) glowHalo(g, 108, 22, 7, "#4d4c38");
      },
      front(g, n) {
        // billowing launchpad steam clouds & runway warning beacons
        cloudBank(g, [[150,47,12,4],[198,47,12,4]], n ? "#9aa8bd" : "#ffffff", n ? "#6b7991" : "#dce6f2", n ? "#465269" : "#b8c6d9");
        for (const bx of [18, 48, 78, 114, 218]) { P(g, bx, GY - 1, "#ff5722"); P(g, bx, GY - 2, "#ffd24a"); }
      }
    },
    mars_dome: {
      back(g, n) {
        // 3-layer Valles Marineris red canyon mesas
        mtnLayer(g, 46, W - 1, GY, [[84,19,48],[144,15,56],[208,20,46]], n ? "#4a2422" : "#e3a684");
        mtnLayer(g, 66, W - 1, GY, [[108,26,44],[174,24,50]], n ? "#381a1a" : "#cf8a66");
        // flat-top mesa plateau on left-mid
        R(g, 66, 30, 26, 16, n ? "#301618" : "#bd7652");
        HL(g, 66, 91, 30, n ? "#5c2e28" : "#e8ab88");
      },
      front(g, n) {
        // Martian boulders, solar array & hydroponic glow
        for (const [rx, rw] of [[22,6],[52,8],[84,6],[112,7],[218,6]]) {
          R(g, rx, GY - 2, rw, 3, n ? "#52251e" : "#a85638"); HL(g, rx, rx + rw - 1, GY - 2, n ? "#73372b" : "#cf7652");
        }
        // small solar panel on left-mid
        R(g, 96, GY - 5, 10, 3, n ? "#28466e" : "#3a6ea5"); VL(g, 101, GY - 2, GY, "#6e7a8a");
      }
    },
    saturn_ring_station: {
      back(g, n) {
        // massive golden-cream Saturn planetary limb rising from lower-left
        CIRC(g, 36, 74, 42, n ? "#5c4a32" : "#e6c999");
        CIRC(g, 36, 74, 38, n ? "#4c3c28" : "#d9b882");
        CIRC(g, 36, 74, 33, n ? "#6b5538" : "#f0d8ab");
        nebula(g, [[70,226,12,4,22,0,n?"#24305c":"#b8d4ee"],[84,220,26,5,18,6,n?"#34265c":"#c8d6f0"]],
          [[76,10,"#fff"],[118,8,"#8ef2ff"],[152,6,"#ffe880"],[206,10,"#fff"]]);
      },
      front(g, n) {
        // glittering icy asteroids along ring trajectory
        for (const [ax, ay] of [[44,44],[68,41],[96,38],[122,35],[198,25],[218,22]]) {
          R(g, ax, ay, 2, 2, n ? "#9ee6ff" : "#ffffff");
        }
      }
    },
    dyson_sphere: {
      back(g, n) {
        nebula(g, [[56,226,14,5,20,0,n?"#3d2818":"#f2dca8"],[68,224,28,6,18,4,n?"#2e1e3a":"#e8d4b8"],[80,220,40,4,22,9,n?"#262448":"#d8dff2"]],
          [[72,9,"#ffe880"],[104,14,"#fff"],[136,8,"#ffd24a"],[208,12,"#ffe880"]]);
        // radiating golden energy beams from the Dyson core
        LN(g, 166, 26, 78, 12, n ? "#5c4420" : "#f0d890");
        LN(g, 166, 26, 84, 42, n ? "#5c4420" : "#f0d890");
        LN(g, 166, 26, 226, 14, n ? "#5c4420" : "#f0d890");
      },
      front(g, n) {
        // distant orbital collector satellites & golden sparks
        for (const [sx, sy] of [[66,34],[92,42],[214,38]]) {
          HL(g, sx - 3, sx + 3, sy, n ? "#ffd24a" : "#d9a02b"); P(g, sx, sy - 1, "#fff8d6"); P(g, sx, sy + 1, "#fff8d6");
        }
        fireflies(g, [[54,28],[84,22],[118,38],[204,18],[220,30]], "#ffe87a", "#ffae34");
      }
    },
    quantum_mirror: {
      back(g, n) {
        nebula(g, [[54,226,16,5,20,0,n?"#2d245c":"#d8d0f5"],[66,226,30,5,18,5,n?"#1f3a5c":"#cce6f5"]],
          [[78,10,"#8ef6ff"],[114,8,"#ff9ef0"],[148,7,"#fff"],[214,11,"#8ef6ff"]]);
        // geometric crystalline mirror-grid horizon below
        const gr = n ? "#2c3468" : "#c4c0e8";
        for (let y = 44; y < H; y += 3) HL(g, 0, W - 1, y, gr);
        for (let x = 10; x < W; x += 18) LN(g, x, 44, x - 12, H - 1, gr);
      },
      front(g, n) {
        // floating prism shards & rainbow quantum glints
        for (const [px, py, c] of [[52,34,"#7ef2ff"],[82,26,"#ff8ce6"],[112,38,"#ffe87a"],[218,34,"#7ef2ff"]]) {
          P(g, px, py - 1, c); HL(g, px - 1, px + 1, py, c); P(g, px, py + 1, c);
        }
      }
    },
    wormhole: {
      back(g, n) {
        nebula(g, [[48,226,14,6,18,0,n?"#2b1e54":"#c4c0e8"],[60,226,28,6,16,7,n?"#1b3459":"#b8d6f0"],[72,226,42,4,20,3,n?"#2d1a4a":"#d0c4e8"]],
          [[68,12,"#8ef6ff"],[96,8,"#d4a6ff"],[126,16,"#fff"],[216,10,"#8ef6ff"]]);
        // warped starlight streaks pulled toward wormhole
        for (const [sx, sy] of [[58,20],[76,34],[94,16],[108,38],[214,22]]) {
          HL(g, sx, sx + 5, sy, n ? "#7a9cff" : "#eef6ff");
        }
      },
      front(g, n) {
        // floating obsidian monolith shards & cyan sparks
        for (const [mx, my] of [[42,40],[78,44],[108,42],[216,40]]) {
          R(g, mx, my, 3, 6, n ? "#28223d" : "#5a5478"); P(g, mx + 1, my + 1, "#6be8ff");
        }
        fireflies(g, [[56,30],[88,24],[118,34],[208,32]], "#6be8ff", "#d49eff");
      }
    },
    time_clocktower: {
      back(g, n) {
        // Gothic twilight city spires & misty purple-gold ridges
        mtnLayer(g, 50, W - 1, GY, [[88,20,48],[144,16,56],[208,21,46]], n ? "#261d40" : "#cfc8e3");
        skyline(g, GY, [[62,12,18,3],[78,10,23,3],[92,14,16,2],[112,12,21,3],[212,14,19,3]], n ? "#1e1636" : "#b8b0d4", n ? "#140e26" : "#9c94bd", n ? "#ffd97d" : "#fff4d6", n);
        // drifting golden sand / clockwork dust
        fireflies(g, [[70,22],[98,18],[122,26],[208,24]], "#ffd24a", "#fff2a8");
      },
      front(g, n) {
        // cobblestone plaza & golden gear accents
        for (let x = 6; x < W; x += 10) HL(g, x, x + 5, GY + 2 + (x % 2), n ? "#4c3f34" : "#8c7a66");
        if (n) {
          waterReflect(g, 170, GY + 2, 16, 4, "#c9a453", "#4c3d32");
        }
      }
    },
    galactic_core: {
      back(g, n) {
        // sweeping emerald-cyan-violet spiral nebula arms
        nebula(g, [[44,226,15,6,18,0,n?"#18424a":"#b2e6dc"],[56,226,28,7,16,5,n?"#24305c":"#c2d6f0"],[68,226,40,5,20,9,n?"#1b4a42":"#bce8d8"]],
          [[64,10,"#8ef5d4"],[92,16,"#fff"],[118,9,"#ffe880"],[208,12,"#8ef5d4"]]);
        // distant floating jade-lantern island on left-mid
        ELL(g, 82, 36, 9, 3, n ? "#20594c" : "#6ec49e");
        TRI_DOWN(g, 82, 38, 5, 7, n ? "#1d2e42" : "#6a889e");
        P(g, 82, 32, "#ffd97d");
      },
      front(g, n) {
        // stardust bridge reflections & supernova sparkles
        for (let x = 16; x < W - 12; x += 16) HL(g, x, x + 6, 48 + (x % 3), n ? "#4ad8b8" : "#d8faf2");
        fireflies(g, [[46,32],[74,24],[106,30],[136,20],[214,26]], "#8ef5d4", "#ffe880");
      }
    },
    singularity_court: {
      back(g, n) {
        nebula(g, [[48,226,16,5,20,0,n?"#3a2414":"#ebd2a8"],[60,226,30,6,18,4,n?"#241b36":"#d8d0e6"]],
          [[70,10,"#ffd97d"],[102,14,"#fff"],[132,8,"#ffae34"],[212,12,"#ffd97d"]]);
        // sweeping relativistic golden lensing arcs across canvas
        for (let x = 36; x < 146; x += 2) {
          const y = 38 + Math.round(Math.sin(x / 22) * 3);
          P(g, x, y, n ? "#8c5c20" : "#e3b566");
        }
      },
      front(g, n) {
        // orbiting golden imperial shards & black-gold reflection horizon
        for (const [gx, gy] of [[48,42],[82,36],[112,44],[216,38]]) {
          HL(g, gx - 2, gx + 2, gy, "#ffd24a"); P(g, gx, gy - 1, "#fff6c4");
        }
        fireflies(g, [[34,34],[66,26],[98,28],[208,24]], "#ffd24a", "#ff8a34");
      }
    },
    secret_palace: {
      back(g, n) {
        // Milky Way star river + sea of celestial violet-gold clouds across x=0..230
        nebula(g, [[46,226,12,5,20,0,n?"#2d245c":"#d6d0f2"],[58,226,22,5,18,6,n?"#3d2c4a":"#f0d8c8"]],
          [[68,8,"#ffe880"],[96,12,"#fff"],[122,7,"#8ef6ff"],[212,9,"#ffe880"]]);
        cloudBank(g, [[20,46,24,6],[64,45,26,6],[112,46,28,6],[166,47,30,6],[214,45,24,6]],
          n ? "#524478" : "#fff8f0", n ? "#3b2f5c" : "#ebdcf5", n ? "#271e42" : "#d4c2eb");
        // distant celestial jade pavilion on left-mid cloud
        R(g, 74, 34, 12, 6, n ? "#6b242c" : "#c8463e");
        HL(g, 72, 87, 33, "#ffd24a"); HL(g, 74, 85, 32, "#ffd24a");
        P(g, 79, 36, "#ffe880"); P(g, 80, 36, "#ffe880");
      },
      front(g, n) {
        // foreground celestial golden-rimmed clouds & starlight sparkles
        cloudBank(g, [[14,51,18,4],[58,50,20,4],[106,51,22,4],[198,51,22,4]],
          n ? "#685591" : "#ffffff", n ? "#4c3c70" : "#f2e6fa", n ? "#32264f" : "#dcc8f0");
        fireflies(g, [[42,30],[70,22],[100,26],[130,18],[214,22]], "#ffe880", "#fff8d6");
      }
    },
  };


  // ---- 2x 高密重采样：Scale2x 平滑斜边 + 彩色光影层次（无黑描边） -------------
  const SW = W * 2, SH = H * 2;
  function hex2rgb(c) {
    if (!c || c[0] !== "#") return null;
    if (c.length === 4) return [parseInt(c[1] + c[1], 16), parseInt(c[2] + c[2], 16), parseInt(c[3] + c[3], 16)];
    return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
  }
  const shadeCache = new Map();
  function shade(c, amt) {
    // amt > 0 提亮（向暖白），amt < 0 压暗（向冷蓝黑）
    const key = c + "|" + amt;
    if (shadeCache.has(key)) return shadeCache.get(key);
    const rgb = hex2rgb(c);
    if (!rgb) { shadeCache.set(key, c); return c; }
    const tgt = amt > 0 ? [255, 250, 236] : [18, 26, 46];
    const k = Math.abs(amt);
    const out = "#" + rgb.map((v, i) => Math.round(v + (tgt[i] - v) * k).toString(16).padStart(2, "0")).join("");
    shadeCache.set(key, out);
    return out;
  }
  function lum(c) { const r = hex2rgb(c); return r ? (r[0] * 0.299 + r[1] * 0.587 + r[2] * 0.114) : 0; }
  function scale2x(src) {
    const d = new Array(SW * SH);
    const at = (x, y) => (x < 0 || y < 0 || x >= W || y >= H) ? null : src[y * W + x];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const E = src[y * W + x];
      const B = at(x, y - 1), Dd = at(x - 1, y), F = at(x + 1, y), Hh = at(x, y + 1);
      let e0 = E, e1 = E, e2 = E, e3 = E;
      if (B !== Hh && Dd !== F) {
        e0 = (Dd === B) ? Dd : E;
        e1 = (B === F) ? F : E;
        e2 = (Dd === Hh) ? Dd : E;
        e3 = (Hh === F) ? F : E;
      }
      const X = x * 2, Y = y * 2;
      d[Y * SW + X] = e0; d[Y * SW + X + 1] = e1;
      d[(Y + 1) * SW + X] = e2; d[(Y + 1) * SW + X + 1] = e3;
    }
    return d;
  }
  function materialHi(d, night) {
    // 在 2x 网格上给成片的同色区域加上细密材质：横向砖/瓦/木板缝 + 竖向错缝，强度克制
    const src = d.slice();
    const at = (x, y) => (x < 0 || y < 0 || x >= SW || y >= SH) ? null : src[y * SW + x];
    for (let y = 2; y < GY * 2; y++) for (let x = 0; x < SW; x++) {
      const c = src[y * SW + x];
      if (c === null) continue;
      // 只处理内部像素（四周同色），避免破坏边缘光影
      if (at(x - 1, y) !== c || at(x + 1, y) !== c || at(x, y - 1) !== c || at(x, y + 1) !== c) continue;
      const row = y % 4 === 0;
      const seam = ((x + (Math.floor(y / 4) % 2) * 3) % 6) === 0 && y % 4 !== 0;
      if (row) d[y * SW + x] = shade(c, -0.09);
      else if (y % 4 === 1) d[y * SW + x] = shade(c, 0.04);
    }
  }
  function relightHi(d, night, soft) {
    const src = d.slice();
    const at = (x, y) => (x < 0 || y < 0 || x >= SW || y >= SH) ? undefined : src[y * SW + x];
    for (let y = 0; y < SH; y++) for (let x = 0; x < SW; x++) {
      const c = src[y * SW + x];
      if (c === null || c === undefined) continue;
      const up = at(x, y - 1), dn = at(x, y + 1), lf = at(x - 1, y), rt = at(x + 1, y);
      const diff = (o) => o !== undefined && o !== c;
      const topEdge = y > 0 && (up === null || (diff(up) && lum(up) < lum(c) - 6));
      const botEdge = y < SH - 1 && diff(dn) && (dn === null ? false : lum(dn) < lum(c) - 6);
      const leftEdge = diff(lf) && (lf === null || lum(lf) < lum(c) - 6);
      const rightEdge = diff(rt) && (rt === null || lum(rt) < lum(c) - 6);
      let out = c;
      if (topEdge) out = shade(c, night ? 0.16 : 0.22);
      else if (leftEdge && !rightEdge) out = shade(c, night ? 0.08 : 0.12);
      if (botEdge && !topEdge) out = shade(out, night ? -0.2 : -0.16);
      else if (rightEdge && !leftEdge && !topEdge) out = shade(out, night ? -0.12 : -0.1);
      // 地面接触投影：物体底部紧贴地面时，右侧地面压暗一格
      d[y * SW + x] = out;
    }
    // 接触阴影
    const src2 = d.slice();
    for (let y = 1; y < SH; y++) for (let x = 0; x < SW - 1; x++) {
      const c = src2[y * SW + x];
      const above = src2[(y - 1) * SW + x];
      if (c === null || above === null || above === undefined) continue;
      // 找到物体底部：当前像素属于地面（与上方物体不同），且上方是物体
      if (c !== above && y >= GY * 2 && y <= GY * 2 + 1) {
        d[y * SW + x] = shade(c, -0.1);
      }
    }
  }
  function serializeHi(d) {
    const by = new Map();
    for (let y = 0; y < SH; y++) {
      let x = 0;
      while (x < SW) {
        const c = d[y * SW + x];
        if (c === null || c === undefined) { x++; continue; }
        let x2 = x; while (x2 + 1 < SW && d[y * SW + x2 + 1] === c) x2++;
        if (!by.has(c)) by.set(c, []);
        const fx = (v) => (v % 2 === 0 ? String(v / 2) : (v / 2).toFixed(1));
        by.get(c).push("M" + fx(x) + " " + fx(y) + "h" + fx(x2 - x + 1) + "v.5h-" + fx(x2 - x + 1) + "Z");
        x = x2 + 1;
      }
    }
    let out = "";
    for (const [c, ds] of by) out += '<path fill="' + c + '" d="' + ds.join("") + '"/>';
    return out;
  }
  function gMain0(g) { return g; }
  const cache = new Map();
  function renderScene(id, night) {
    const key = id + (night ? "|n" : "|d");
    if (cache.has(key)) return cache.get(key);
    const def = HOUSES[id] || HOUSES.street;
    let out;
    if (def.raw) out = def.raw;
    else {
      const layer = SCENE_LAYERS[id];
      const gBack = mk(), gMain = mk(), gFront = mk();
      if (layer && layer.back) layer.back(gBack, night);
      def.draw(gMain, night);
      if (layer && layer.front) layer.front(gFront, night);
      const hBack = scale2x(gBack), hMain = scale2x(gMain), hFront = scale2x(gFront);
      relightHi(hBack, night, true);
      materialHi(hMain, night);
      relightHi(hMain, night, false);
      relightHi(hFront, night, true);
      out = skyMarkup(def.sky, night) + serializeHi(hBack) + serializeHi(hMain) + serializeHi(hFront);
    }
    cache.set(key, out);
    return out;
  }

  // ---- real-time pixel weather overlays (230x54 crispEdges) -----------------
  const WEATHER_CONDITIONS = Object.freeze(["clear", "cloudy", "rain", "snow", "thunder", "fog"]);
  const WEATHER_EXEMPT = new Set([
    "atlantis", "obsidian_fortress",
    "lunar_base", "rocket", "mars_dome", "saturn_ring_station", "dyson_sphere",
    "quantum_mirror", "wormhole", "galactic_core", "singularity_court", "secret_palace",
  ]);
  const WEATHER_ALIASES = {
    clear: "clear", sunny: "clear", windy: "clear",
    cloudy: "cloudy", overcast: "cloudy",
    rain: "rain",
    snow: "snow",
    thunder: "thunder",
    fog: "fog",
  };
  function normalizeCondition(c) { return WEATHER_ALIASES[String(c || "").toLowerCase()] || "clear"; }
  function supportsWeather(id) { return !WEATHER_EXEMPT.has(resolve(id)); }

  function wxCloudBank(g, clouds, main, shade, hi) {
    for (const [cx, cy, rx, ry] of clouds) {
      ELL(g, cx, cy, rx, ry, main);
      ELL(g, cx - Math.round(rx * 0.45), cy + 1, Math.max(2, Math.round(rx * 0.55)), Math.max(1, ry - 1), main);
      ELL(g, cx + Math.round(rx * 0.45), cy + 1, Math.max(2, Math.round(rx * 0.55)), Math.max(1, ry - 1), main);
      HL(g, cx - rx + 2, cx + rx - 2, cy + ry, shade);
      if (hi && ry >= 2) HL(g, cx - Math.round(rx * 0.5), cx + Math.round(rx * 0.35), cy - ry + 1, hi);
    }
  }

  const wxCache = new Map();
  function weatherOverlay(condition, night, houseId) {
    const cond = normalizeCondition(condition);
    if (cond === "clear") return "";
    if (houseId && !supportsWeather(houseId)) return "";
    const key = cond + (night ? "|n" : "|d");
    if (wxCache.has(key)) return wxCache.get(key);
    let out = "";

    if (cond === "cloudy") {
      const veil = night ? "rgba(10,18,34,.22)" : "rgba(110,136,158,.14)";
      out += '<rect x="0" y="0" width="230" height="54" fill="' + veil + '"/>';
      const g = mk();
      const main = night ? "#334763" : "#e7f1f5";
      const shade = night ? "#23334a" : "#c7dae2";
      const hi = night ? "#465e7e" : "#f7fcff";
      // Keep x=0..76 ultra-thin at top edge so TooToo title stays crisp
      wxCloudBank(g, [[28, 1, 14, 2], [68, 2, 11, 2], [108, 6, 17, 4], [148, 4, 15, 3], [192, 7, 19, 4], [224, 5, 11, 3]], main, shade, hi);
      out += '<g class="wx-clouds">' + serialize(g, null) + '</g>';
    } else if (cond === "rain" || cond === "thunder") {
      const isStorm = cond === "thunder";
      const veil = night
        ? (isStorm ? "rgba(4,8,20,.34)" : "rgba(8,14,28,.24)")
        : (isStorm ? "rgba(38,52,74,.22)" : "rgba(70,98,126,.15)");
      out += '<rect x="0" y="0" width="230" height="54" fill="' + veil + '"/>';
      const cg = mk();
      const main = night ? (isStorm ? "#1c283d" : "#283952") : (isStorm ? "#5d7189" : "#8ea4b8");
      const shade = night ? (isStorm ? "#111929" : "#1c293d") : (isStorm ? "#455870" : "#71899e");
      const hi = night ? (isStorm ? "#2a3b56" : "#384e6e") : (isStorm ? "#768ba3" : "#aec1d1");
      wxCloudBank(cg, [[26, 0, 15, 2], [66, 1, 12, 2], [104, 4, 19, 4], [144, 3, 18, 4], [188, 5, 21, 4], [224, 3, 12, 3]], main, shade, hi);
      out += '<g class="wx-clouds">' + serialize(cg, null) + '</g>';

      const dropA = night ? (isStorm ? "#8fb8e6" : "#78a6d6") : (isStorm ? "#4b749e" : "#5a8ab8");
      const dropB = night ? "#b8d6f5" : "#84b0d9";
      const buildDrops = (offsetX, offsetY, col) => {
        let dLeft = "", dRight = "";
        for (let x = offsetX; x < W; x += 11) {
          const y0 = 10 + ((x * 7 + offsetY) % 30);
          const seg = "M" + x + " " + y0 + "h1v2h-1ZM" + (x - 1) + " " + (y0 + 2) + "h1v2h-1Z";
          if (x < 76) dLeft += seg; else dRight += seg;
        }
        return '<path fill="' + col + '" opacity=".42" d="' + dLeft + '"/><path fill="' + col + '" opacity=".85" d="' + dRight + '"/>';
      };
      out += '<g class="wx-rain-a">' + buildDrops(6, 0, dropA) + '</g>';
      out += '<g class="wx-rain-b">' + buildDrops(11, 17, dropB) + '</g>';

      // subtle ground splashes
      let sp = "";
      for (let x = 14; x < W; x += 19) sp += "M" + x + " 46h1v1h-1ZM" + (x + 2) + " 45h1v1h-1Z";
      out += '<path class="wx-splash" fill="' + dropB + '" opacity=".55" d="' + sp + '"/>';

      if (isStorm) {
        const lg = mk();
        const bolt = [[133,8],[132,9],[131,10],[130,11],[129,12],[128,13],[129,14],[130,14],[131,14],[132,14],[133,14],[132,15],[131,16],[130,17],[129,18],[128,19],[127,20],[126,21],[127,22],[128,22],[129,22],[130,22],[129,23],[128,24],[127,25],[126,26],[125,27],[124,28],[123,29],[122,30],[121,31]];
        for (const [bx, by] of bolt) { P(lg, bx - 1, by, "#ffd24a"); P(lg, bx + 1, by, "#ffd24a"); P(lg, bx, by, "#fff8c4"); }
        out += '<g class="wx-bolt">' + serialize(lg, null) + '</g>';
      }
    } else if (cond === "snow") {
      const veil = night ? "rgba(14,24,44,.16)" : "rgba(196,222,240,.14)";
      out += '<rect x="0" y="0" width="230" height="54" fill="' + veil + '"/>';
      const cg = mk();
      const main = night ? "#3a4f6d" : "#eef6fa";
      const shade = night ? "#283952" : "#d0e2ec";
      wxCloudBank(cg, [[24, 0, 14, 2], [68, 1, 11, 2], [112, 4, 17, 3], [160, 3, 16, 3], [204, 5, 17, 3]], main, shade, null);
      out += '<g class="wx-clouds">' + serialize(cg, null) + '</g>';

      const flA = night ? "#eef7ff" : "#ffffff";
      const flB = night ? "#b8d4ee" : "#dff0fa";
      const buildFlakes = (seed, col, big) => {
        let dL = "", dR = "";
        for (let x = seed; x < W; x += 13) {
          const y0 = 7 + ((x * 11 + seed * 5) % 38);
          const sz = big && (x % 2 === 0) ? 2 : 1;
          const seg = "M" + x + " " + y0 + "h" + sz + "v" + sz + "h-" + sz + "Z";
          if (x < 76) dL += seg; else dR += seg;
        }
        return '<path fill="' + col + '" opacity=".45" d="' + dL + '"/><path fill="' + col + '" opacity=".92" d="' + dR + '"/>';
      };
      out += '<g class="wx-snow-a">' + buildFlakes(5, flA, true) + '</g>';
      out += '<g class="wx-snow-b">' + buildFlakes(11, flB, false) + '</g>';
    } else if (cond === "fog") {
      const veil = night ? "rgba(32,48,68,.24)" : "rgba(226,236,240,.22)";
      out += '<rect x="0" y="0" width="230" height="54" fill="' + veil + '"/>';
      const f1 = night ? "#5c7592" : "#f4f9fa";
      const f2 = night ? "#415975" : "#dce9ec";
      // Horizontal layered pixel mist ribbons kept below the left TooToo title
      out += '<g class="wx-fog-a" opacity=".55">'
        + '<path fill="' + f1 + '" d="M0 30h88v2H0ZM106 28h92v2h-92ZM210 31h20v2h-20ZM16 40h110v2H16ZM142 39h88v2h-88Z"/>'
        + '</g>';
      out += '<g class="wx-fog-b" opacity=".45">'
        + '<path fill="' + f2 + '" d="M0 35h64v2H0ZM78 34h108v2H78ZM198 36h32v2h-32ZM0 45h132v2H0ZM148 44h82v2h-82Z"/>'
        + '</g>';
    }

    wxCache.set(key, out);
    return out;
  }

  function resolve(id) { return Object.prototype.hasOwnProperty.call(HOUSES, id) ? id : "street"; }

  const api = {
    ids: Object.freeze(Object.keys(HOUSES)),
    has: (id) => Object.prototype.hasOwnProperty.call(HOUSES, id),
    render(id) {
      const r = resolve(id);
      if (HOUSES[r].raw) return MOGANSHAN_CABIN;
      return '<g class="day-scene" data-house="' + r + '">' + renderScene(r, false) + '</g><g class="night-scene" data-house="' + r + '">' + renderScene(r, true) + '</g>';
    },
    renderMode(id, night) { return renderScene(resolve(id), !!night); },
    WEATHER_CONDITIONS,
    supportsWeather,
    normalizeWeather: normalizeCondition,
    weatherOverlay(condition, night, id) { return weatherOverlay(condition, !!night, id); },
    renderWeather(condition, id) {
      const r = resolve(id);
      if (!supportsWeather(r)) return "";
      const c = normalizeCondition(condition);
      if (c === "clear") return "";
      return '<g class="day-scene" data-weather="' + c + '">' + weatherOverlay(c, false, r) + '</g><g class="night-scene" data-weather="' + c + '">' + weatherOverlay(c, true, r) + '</g>';
    },
  };
  if (typeof module === "object" && module.exports) module.exports = api;
  global.TooTooBannerScenes = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
