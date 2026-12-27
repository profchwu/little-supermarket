// 商品、食譜、任務與獎勵資料。改價格或新增商品只需要動這個檔案。
export const ZONES = {
  produce: { name: '蔬果區', en: 'Fruits & Veggies', color: '#4a9a43', pale: '#dff0c9' },
  snack:   { name: '零食區', en: 'Snacks',           color: '#ee7f1f', pale: '#ffe7c4' },
  drink:   { name: '飲料區', en: 'Drinks',           color: '#dc4141', pale: '#ffdcd4' },
  chill:   { name: '冷藏區', en: 'Chilled',          color: '#2f93cc', pale: '#d8f0fb' },
  frozen:  { name: '冷凍區', en: 'Frozen',           color: '#5563cf', pale: '#e0e4ff' },
  grocery: { name: '食品區', en: 'Groceries',        color: '#a9672e', pale: '#f6e3c8' },
};
// id, 名稱, 區, 售價, 進貨成本, 量詞, 形狀, 顏色...
const raw = [
  ['apple','蘋果','produce',15,10,'顆','apple','#d93a34'],
  ['banana','香蕉','produce',12,8,'根','banana','#ffd23f'],
  ['tomato','番茄','produce',10,6,'顆','tomato','#ee4b32'],
  ['cabbage','高麗菜','produce',45,30,'顆','cabbage','#a5d46a'],
  ['carrot','紅蘿蔔','produce',14,9,'根','carrot','#f5832a'],
  ['potato','馬鈴薯','produce',16,10,'顆','potato','#cfa164'],
  ['chips','洋芋片','snack',35,22,'包','bag','#f6b820','#c8371f'],
  ['cookie','餅乾','snack',30,20,'盒','box','#b96f3a','#fff1d6'],
  ['choco','巧克力','snack',40,28,'盒','boxs','#5b3324','#f3c777'],
  ['candy','糖果','snack',20,12,'包','bag','#f0709b','#fff'],
  ['popcorn','爆米花','snack',45,30,'包','bag','#e14a41','#fff4d2'],
  ['seaweed','海苔','snack',38,25,'包','bag','#2f7d55','#f4f1c9'],
  ['water','礦泉水','drink',15,9,'瓶','bottle','#8fd4ef','#2e7fc1'],
  ['cola','可樂','drink',25,16,'罐','can','#c92f35','#fff'],
  ['juice','柳橙汁','drink',40,26,'瓶','bottle','#ff9a2b','#e2621b'],
  ['tea','綠茶','drink',20,12,'瓶','bottle','#7fb548','#2f7d3f'],
  ['soy','豆漿','drink',25,15,'盒','carton','#f1e3c3','#3f9a6a'],
  ['sport','運動飲料','drink',30,19,'瓶','bottle','#dff2f7','#3358c4'],
  ['milk','鮮奶','chill',50,36,'盒','carton','#fdfdfd','#3f8fd8'],
  ['egg','雞蛋','chill',60,42,'盒','eggs','#efc9a0','#8d9aa5'],
  ['cheese','起司','chill',65,45,'盒','boxs','#ffc93c','#d5711c'],
  ['yogurt','優格','chill',28,18,'杯','cup','#fff6f7','#e9628b'],
  ['tofu','豆腐','chill',18,11,'盒','tray','#fffaf0','#3d9c94'],
  ['butter','奶油','chill',70,50,'條','boxs','#ffe58a','#2b6fae'],
  ['dumpling','水餃','frozen',90,62,'包','bag','#4d8ed6','#fff'],
  ['icecream','冰淇淋','frozen',55,38,'杯','cup','#ffc4d6','#8e5bbd'],
  ['nugget','雞塊','frozen',80,56,'包','bag','#f5a623','#a13a12'],
  ['fish','魚片','frozen',120,85,'盒','tray','#9fd8e8','#1f5f94'],
  ['corn','玉米粒','frozen',42,28,'包','bag','#ffdc4a','#3a8c3f'],
  ['pizza','披薩','frozen',130,90,'盒','pizza','#e8503a','#ffe7ad'],
  ['rice','白米','grocery',110,78,'包','sack','#f4ead6','#c0392b'],
  ['toast','吐司','grocery',40,27,'條','loaf','#d99a55','#fff3da'],
  ['pasta','義大利麵','grocery',48,32,'盒','box','#2f6fb0','#ffd76a'],
  ['noodle','麵條','grocery',32,20,'包','boxs','#fff0c6','#c0392b'],
  ['ketchup','番茄醬','grocery',45,30,'瓶','bottle','#d8362c','#fff'],
  ['soysauce','醬油','grocery',60,41,'瓶','bottle','#4a2a1e','#d8362c'],
];
export const PRODUCTS = raw.map((r, i) => ({ id: r[0], name: r[1], zone: r[2], ref: r[3], cost: r[4], unit: r[5], shape: r[6], c1: r[7], c2: r[8] || '#fff', i }));
export const P = Object.fromEntries(PRODUCTS.map(p => [p.id, p]));
export const byZone = z => PRODUCTS.filter(p => p.zone === z);

export const LEVELS = {
  1: { name: '低年級', sub: '一、二年級', desc: '100 以內加減、簡單乘法、平分' },
  2: { name: '中年級', sub: '三、四年級', desc: '多位數四則、滿額折扣、單價' },
  3: { name: '高年級', sub: '五、六年級', desc: '折扣率、比率、成本與利潤' },
};
export const ROLES = {
  customer: { name: '購物顧客', icon: 'cart', desc: '照清單採買，把花費控制在預算內' },
  cashier:  { name: '收銀員', icon: 'scan', desc: '掃描商品、算總額、正確找零' },
  manager:  { name: '店長', icon: 'store', desc: '補貨、定價、排班，讓小店賺錢' },
};
export const RECIPES = [
  { id: 'tomatoegg', name: '番茄炒蛋', need: { tomato: 2, egg: 1 }, per: ['tomato', 2, '顆'], steps: ['洗淨番茄、切塊', '把蛋打散', '請大人開火，先炒蛋', '加入番茄拌炒、起鍋'] },
  { id: 'cheesetoast', name: '起司吐司', need: { toast: 1, cheese: 1 }, per: ['toast', 2, '片'], steps: ['先把手洗乾淨', '在吐司上放起司片', '請大人放進烤箱', '戴手套拿出來放涼'] },
  { id: 'yogurtcup', name: '水果優格杯', need: { apple: 1, banana: 1, yogurt: 1 }, per: ['yogurt', 3, '匙'], steps: ['水果洗乾淨', '切成小丁', '放進杯子', '淋上優格'] },
  { id: 'bananamilk', name: '香蕉牛奶', need: { banana: 2, milk: 1 }, per: ['banana', 2, '根'], steps: ['香蕉剝皮', '切成小段放進果汁機', '倒入鮮奶', '蓋緊蓋子再按開關'] },
  { id: 'pasta', name: '番茄義大利麵', need: { pasta: 1, tomato: 2, ketchup: 1 }, per: ['pasta', 2, '把'], steps: ['請大人煮一鍋滾水', '放入麵條煮熟', '瀝乾麵條', '拌入番茄醬汁'] },
  { id: 'cornsoup', name: '玉米濃湯', need: { corn: 1, milk: 1, potato: 1 }, per: ['corn', 5, '匙'], steps: ['馬鈴薯削皮切丁', '加水煮軟', '放入玉米粒與鮮奶', '小火攪拌到濃稠'] },
  { id: 'braisedtofu', name: '醬燒豆腐', need: { tofu: 2, soysauce: 1 }, per: ['tofu', 2, '塊'], steps: ['豆腐切成厚片', '請大人把豆腐煎黃', '加入醬油和一點水', '煮到收汁'] },
  { id: 'dumplingmeal', name: '水餃蔬菜餐', need: { dumpling: 1, cabbage: 1, carrot: 1 }, per: ['dumpling', 8, '顆'], steps: ['蔬菜洗淨切好', '請大人煮一鍋滾水', '放入水餃煮到浮起', '加入蔬菜燙熟、盛盤'] },
];
// 印章兌換：印章來自完成學習任務，不是遊戲金錢。n 是需要的印章數，kind 決定兌換後放在哪裡
export const REWARDS = [
  { id: 'deco_balloon', n: 2, kind: 'deco', name: '彩色氣球' }, { id: 'deco_rug', n: 3, kind: 'deco', name: '彩虹地毯' }, { id: 'deco_flowers', n: 3, kind: 'deco', name: '花圃' }, { id: 'deco_lantern', n: 4, kind: 'deco', name: '紅燈籠' }, { id: 'deco_garland', n: 4, kind: 'deco', name: '慶典彩旗' },
  { id: 'deco_bench', n: 4, kind: 'deco', name: '休息長椅' }, { id: 'deco_clock', n: 5, kind: 'deco', name: '大時鐘' }, { id: 'deco_lights', n: 5, kind: 'deco', name: '彩色燈串' }, { id: 'deco_snowman', n: 6, kind: 'deco', name: '雪人' }, { id: 'deco_statue', n: 6, kind: 'deco', name: '蘋果雕像' }, { id: 'deco_tree', n: 8, kind: 'deco', name: '聖誕樹' }, { id: 'deco_aquarium', n: 10, kind: 'deco', name: '水族箱' },
  { id: 'floor_mint', n: 3, kind: 'floor', name: '薄荷格子地板' }, { id: 'floor_pink', n: 3, kind: 'floor', name: '櫻花格子地板' }, { id: 'floor_sea', n: 3, kind: 'floor', name: '海洋格子地板' }, { id: 'floor_wood', n: 4, kind: 'floor', name: '木紋地板' }, { id: 'lemon', n: 3, kind: 'wall', name: '檸檬黃牆面' }, { id: 'lavender', n: 3, kind: 'wall', name: '薰衣草牆面' },
  { id: 'cap', n: 2, kind: 'hat', name: '棒球帽' }, { id: 'beret', n: 3, kind: 'hat', name: '貝雷帽' }, { id: 'chef', n: 4, kind: 'hat', name: '主廚帽' }, { id: 'crown', n: 8, kind: 'hat', name: '金色皇冠' }, { id: 'glasses', n: 3, kind: 'acc', name: '圓框眼鏡' }, { id: 'scarf', n: 3, kind: 'acc', name: '紅色圍巾' }, { id: 'bag', n: 4, kind: 'acc', name: '小背包' },
  { id: 'cart_sky', n: 4, kind: 'cart', name: '天空藍購物車', c: '#2f93cc' }, { id: 'cart_mint', n: 4, kind: 'cart', name: '薄荷綠購物車', c: '#46a35a' }, { id: 'cat_bow', n: 3, kind: 'catw', name: '店貓的領結' }, { id: 'cat_bed', n: 4, kind: 'catw', name: '店貓的軟墊' },
  { id: 'rabbit', n: 5, kind: 'pet', name: '小兔子' }, { id: 'chick', n: 5, kind: 'pet', name: '小雞' }, { id: 'sheep', n: 7, kind: 'pet', name: '小綿羊' }, { id: 'penguin', n: 9, kind: 'pet', name: '小企鵝' },
];
export const PETS = { cat: '小貓', dog: '小狗', pig: '小豬', cow: '小牛' }; // 一開始就能選，其他用印章兌換
export const GOALS = [{ name: '繪本一本', cost: 250 }, { name: '跳繩和毽子', cost: 400 }, { name: '桌遊', cost: 680 }, { name: '小小腳踏車', cost: 1800 }];
// 每日任務：n 是 [最少, 最多]，每天隨機抽項目和數量
export const TASKS = {
  list:    { name: () => '完成今天的購物清單', role: 'customer', n: [1, 1] },
  cashier: { name: n => `幫 ${n} 位客人結帳`, role: 'cashier', n: [1, 3] },
  quiz:    { name: n => `完成 ${n} 題數學練習`, n: [3, 6] },
  manage:  { name: () => '補貨並營業一天', role: 'manager', n: [1, 1] },
  cook:    { name: n => `做好 ${n} 道料理`, n: [1, 2] },
  help:    { name: n => `完成 ${n} 個路人的任務`, n: [1, 3] },
  pet:     { name: n => `摸店裡的動物 ${n} 次`, n: [2, 4] },
  water:   { name: n => `幫 ${n} 盆植物澆水`, n: [2, 4] },
  goal:    { name: n => `踢進 ${n} 球`, n: [1, 3] },
  star:    { name: n => `找到 ${n} 顆藏起來的星星`, n: [1, 3] },
  clean:   { name: n => `打掃 ${n} 個髒掉的地方`, n: [2, 4] },
  find:    { name: () => '摸到 1 隻躲在角落的小動物', n: [1, 1] },
};
// 玩偶：完成一個任務得到 1 張兌換券，1 張換 1 個
export const DOLLS = Object.entries({ bear: '小棕熊', polar: '北極熊', blackbear: '台灣黑熊', panda: '貓熊', koala: '無尾熊', rabbit: '兔子', cat: '橘貓', dog: '小狗', fox: '狐狸', pig: '小豬', cow: '乳牛', sheep: '綿羊', tiger: '老虎', lion: '獅子', monkey: '猴子', elephant: '大象', giraffe: '長頸鹿', hippo: '河馬', mouse: '小老鼠', frog: '青蛙', dino: '小恐龍', unicorn: '獨角獸', chick: '小雞', duck: '鴨子', owl: '貓頭鷹', penguin: '企鵝', whale: '鯨魚', octopus: '章魚', bee: '小蜜蜂', ladybug: '瓢蟲' }).map(([id, name]) => ({ id: 'doll_' + id, look: id, name: name + '玩偶', kind: 'doll', n: 1 }));
export const HAIR = { short: '短髮', bob: '鮑伯頭', pony: '馬尾', buns: '雙丸子', curly: '捲髮', spiky: '刺蝟頭', long: '長直髮' };
// 一開始就能戴的造型帽
export const HATS = { santa: '聖誕老公公', apple: '紅蘋果', orange: '橘子', banana: '香蕉', watermelon: '西瓜', navel: '柳丁', pineapple: '鳳梨', sugarapple: '釋迦', grape: '葡萄', persimmon: '柿子', guava: '芭樂', dragonfruit: '火龍果', kiwi: '奇異果', melon: '哈密瓜' };
export const OUTFITS = { tee: 'T 恤短褲', hoodie: '連帽外套', overall: '吊帶褲', dress: '洋裝', stripe: '條紋衫' };
export const HAIRC = ['#2b1c18', '#5a3421', '#9a5b2c', '#d99b3d', '#c4472e', '#4a5fb0', '#d3709b'];
export const CLOTHC = ['#f0503c', '#ffb52e', '#2f93cc', '#46a35a', '#8f62c9', '#f08cae', '#3d4a5c'];
export const SKIN = ['#ffd9b8', '#f3bd92', '#d8976a', '#a8683f', '#754427'];
export const STAFF = [['ming', '阿明'], ['yun', '小芸'], ['de', '阿德'], ['shan', '小珊']];
export const PERIODS = ['早班', '午班', '晚班'];
export const SKILLS = {
  add:    { name: '加減計算', short: '加減' },
  mul:    { name: '乘法應用', short: '乘法' },
  div:    { name: '平分與單價', short: '除法' },
  change: { name: '付款與找零', short: '找零' },
  budget: { name: '預算與儲蓄', short: '預算' },
  disc:   { name: '折扣優惠', short: '折扣' },
  comp:   { name: '價格比較', short: '比價' },
  profit: { name: '成本、利潤與庫存', short: '利潤' },
};

export const DISHES = RECIPES.map(r => ({ id: 'dish_' + r.id, look: r.id, kind: 'dish', name: r.name }));
