#include <Arduino.h>
#include <BLEDevice.h>
#include <BLEServer.h>
#include <BLEUtils.h>
#include "esp_sleep.h"
#include <atomic>

//Indentifiers for the app I'll build and also this was what the AI suggested :p
#define SERVICE_UUID        "4fafc201-1fb5-459e-8fcc-c5c9c331914b"
#define CHARACTERISTIC_UUID "beb5483e-36e1-4688-b7f5-ea07361b26a8"

constexpr uint8_t CHARGE_SENSE_PIN = 4; 
constexpr uint8_t RMOTOR_PIN = 2;
constexpr uint8_t RMOTOR2_PIN = 3;
constexpr uint8_t LMOTOR_PIN = 10;
constexpr uint8_t LMOTOR2_PIN = 9;

//state machine to store the motors different states!~
enum class MotorCommand : uint8_t {
  Stop,
  Left,
  Right,
  Forward,
  Reverse,
  NoCommand
};

//the next state
std::atomic<MotorCommand> incomingCommand{MotorCommand::NoCommand};


void playMotors(int left = 0, int right = 0) {
  if (left > 0) {
    digitalWrite(LMOTOR_PIN, HIGH);
    digitalWrite(LMOTOR2_PIN, LOW);
  } else if (left < 0) {
    digitalWrite(LMOTOR_PIN, LOW);
    digitalWrite(LMOTOR2_PIN, HIGH);
  } else {
    digitalWrite(LMOTOR_PIN, LOW);
    digitalWrite(LMOTOR2_PIN, LOW);
  }
  if (right > 0) {
    digitalWrite(RMOTOR_PIN, HIGH);
    digitalWrite(RMOTOR2_PIN, LOW);
  } else if (right < 0) {
    digitalWrite(RMOTOR_PIN, LOW);
    digitalWrite(RMOTOR2_PIN, HIGH);
  } else {
    digitalWrite(RMOTOR_PIN, LOW);
    digitalWrite(RMOTOR2_PIN, LOW);
  }
}
void goToDeepSleep() {
  esp_deep_sleep_enable_gpio_wakeup(1ULL << CHARGE_SENSE_PIN, ESP_GPIO_WAKEUP_GPIO_LOW);

  Serial.println("Charging detected. Entering deep sleep...");
  Serial.flush();
  esp_deep_sleep_start();
}

class MyServerCallbacks : public BLEServerCallbacks {
  void onConnect(BLEServer* pServer) {
    Serial.println("Controller connected!");
  }
  void onDisconnect(BLEServer* pServer) {
    incomingCommand.store(MotorCommand::Stop);
    playMotors(0, 0);
    BLEDevice::startAdvertising();
  }
};

class MyCallbacks : public BLECharacteristicCallbacks {
  void onWrite(BLECharacteristic *pChar) {
    String rxValue = pChar->getValue();
    rxValue.trim();

    if (rxValue.equalsIgnoreCase("Left")) {
      incomingCommand.store(MotorCommand::Left);
    } else if (rxValue.equalsIgnoreCase("Right")) {
      incomingCommand.store(MotorCommand::Right);
    } else if (rxValue.equalsIgnoreCase("Down") ||
               rxValue.equalsIgnoreCase("Reverse")) {
      incomingCommand.store(MotorCommand::Reverse);
    } else if (rxValue.equalsIgnoreCase("Up") ||
               rxValue.equalsIgnoreCase("Forward")) {
      incomingCommand.store(MotorCommand::Forward);
    } else {
      incomingCommand.store(MotorCommand::Stop);
    }
  }
};

void setup() {
  Serial.begin(115200);
  delay(200);

  pinMode(CHARGE_SENSE_PIN, INPUT_PULLDOWN);

  if (digitalRead(CHARGE_SENSE_PIN) == HIGH) {
    goToDeepSleep();
  }

  pinMode(RMOTOR_PIN, OUTPUT);
  pinMode(RMOTOR2_PIN, OUTPUT);
  pinMode(LMOTOR_PIN, OUTPUT);
  pinMode(LMOTOR2_PIN, OUTPUT);
  playMotors(0, 0);

  BLEDevice::init("Mimibot!~");
  BLEServer *pServer = BLEDevice::createServer();
  pServer->setCallbacks(new MyServerCallbacks());

  BLEService *pService = pServer->createService(SERVICE_UUID);
  BLECharacteristic *pCharacteristic = pService->createCharacteristic(
    CHARACTERISTIC_UUID,
    BLECharacteristic::PROPERTY_WRITE |
    BLECharacteristic::PROPERTY_WRITE_NR
  );

  pCharacteristic->setCallbacks(new MyCallbacks());
  pService->start();

  BLEAdvertising *pAdvertising = BLEDevice::getAdvertising();
  pAdvertising->addServiceUUID(SERVICE_UUID);
  pAdvertising->start();
  Serial.println("Ready!~");
}


void loop() {
  MotorCommand command = incomingCommand.exchange(MotorCommand::NoCommand);
  switch (command) {
    case MotorCommand::Left:
      //Serial.println("Going Left!~");
      playMotors(1, -1);
      break;
    case MotorCommand::Right:
      //Serial.println("Going Right (Cuz I'm always right :3)!~");
      playMotors(-1, 1);
      break;
    case MotorCommand::Reverse:
      //Serial.println("Going Down Down Down!~");
      playMotors(-1, -1);
      break;
    case MotorCommand::Forward:
      //Serial.println("Up! Up! And Away!~");
      playMotors(1, 1);
      break;
    case MotorCommand::Stop:
      //Serial.println("Stop!?!");
      playMotors(0, 0);
      break;
    case MotorCommand::NoCommand:
      break;
  }
} 
 
