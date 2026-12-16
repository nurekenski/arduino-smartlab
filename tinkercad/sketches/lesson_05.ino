// 5-сабақ. setup() және loop() функциялары
// Serial Monitor-дағы хабарлар латын әрпімен: Tinkercad кириллицаны көрсетпейді.
// setup() бір рет, loop() шексіз қайталанады.
// Serial Monitor-ды ашып, айналым санын бақыла.
int counter = 0;

void setup() {
  Serial.begin(9600);
  Serial.println("setup: bir ret");
  pinMode(13, OUTPUT);
}

void loop() {
  counter = counter + 1;
  Serial.print("loop ainalymy: ");
  Serial.println(counter);
  digitalWrite(13, HIGH);
  delay(500);
  digitalWrite(13, LOW);
  delay(500);
}
