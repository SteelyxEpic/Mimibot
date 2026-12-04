#include <HardwareSerial.h>
int Rmotor = 3;
int Rmotor2 = 2;
int Lmotor = 21;
int Lmotor2 = 20;
HardwareSerial BTSerial(1);

void setup() {
  // put your setup code here, to run once:
  Serial.begin(115200);
  pinMode(Rmotor, OUTPUT);
  pinMode(Lmotor, OUTPUT);
  pinMode(Lmotor2, OUTPUT);
  pinMode(Rmotor2, OUTPUT);
  BTSerial.begin(9600, SERIAL_8N1, 9, 10);
  
    BTSerial.setTimeout(10); 
}

void playMotors(int left = 0, int right = 0) {
  if (left > 0) {
    digitalWrite(Lmotor, 1);
    digitalWrite(Lmotor2, 0);
  } else if (left < 0) {
    digitalWrite(Lmotor, 0);
    digitalWrite(Lmotor2, 1);
  } else {
    digitalWrite(Lmotor, 0);
    digitalWrite(Lmotor2, 0);
  }
  if (right > 0) {
    digitalWrite(Rmotor, 1);
    digitalWrite(Rmotor2, 0);
  } else if (right < 0) {
    digitalWrite(Rmotor, 0);
    digitalWrite(Rmotor2, 1);
  } else {
    digitalWrite(Rmotor, 0);
    digitalWrite(Rmotor2, 0);
  }
}
void loop() {
 if (BTSerial.available()) {
    // Read all incoming characters until a newline character (\n) arrives
    String temp = BTSerial.readStringUntil('\n');
    Serial.println(temp);
    
    // Trim accidental spaces or hidden windows carriage return characters (\r)
    temp.trim(); 

    // Now you can test the whole word together
    if (temp == "Left") {
      Serial.println("Action: Moving Left!");
      playMotors(1,-1);
    }else if (temp == "Right") {
      Serial.println("Action: Moving Right!");
      playMotors(-1,1);
    } else if (temp == "Down") {
      Serial.println("Action: Moving Down!");
      playMotors(-1,-1);
    } else if (temp == "Up") {
      Serial.println("Action: Moving Up!");
      playMotors(1,1);
    } else{
      playMotors();
    }
  }else{
    //Serial.println("Awaiting input");
  }
}
 
