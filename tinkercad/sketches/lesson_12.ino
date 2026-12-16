// 12-сабақ. RGB LED және түстерді басқару
// Serial Monitor-дағы хабарлар латын әрпімен: Tinkercad кириллицаны көрсетпейді.
// Сызба: R -> 220 Ом -> 9-пин, G -> 220 Ом -> 10-пин, B -> 220 Ом -> 11-пин,
// ортақ катод (Катод) -> GND. 9, 10, 11 — ШИМ (~) пиндері.
const int R_PIN = 9;
const int G_PIN = 10;
const int B_PIN = 11;

void setColor(int r, int g, int b, const char* name) {
  analogWrite(R_PIN, r);   // 0 — өшірулі, 255 — толық жарықтылық
  analogWrite(G_PIN, g);
  analogWrite(B_PIN, b);
  Serial.println(name);
  delay(800);              // түс 0,8 секунд тұрады
}

void setup() {
  pinMode(R_PIN, OUTPUT);
  pinMode(G_PIN, OUTPUT);
  pinMode(B_PIN, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  setColor(255, 0, 0, "Red");
  setColor(0, 255, 0, "Green");
  setColor(0, 0, 255, "Blue");
  setColor(255, 255, 0, "Yellow (R+G)");
  setColor(255, 0, 255, "Magenta (R+B)");
  setColor(0, 255, 255, "Cyan (G+B)");
  setColor(255, 255, 255, "White (R+G+B)");
  setColor(255, 120, 0, "Orange (255,120,0)");
  setColor(0, 0, 0, "Off");
}
