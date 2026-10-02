/* Example programs from the VEX V5 course, each paired with a field scenario. */
(function (root) {
  const CONFIG = `from vex import *

brain = Brain()

# ---------- Rover's configuration ----------
left_motor = Motor(Ports.PORT1, GearSetting.RATIO_18_1, False)
right_motor = Motor(Ports.PORT10, GearSetting.RATIO_18_1, True)
drivetrain = DriveTrain(left_motor, right_motor, 319.19, 295, 230, MM, 1)
arm_motor = Motor(Ports.PORT8, GearSetting.RATIO_18_1, False)
claw_motor = Motor(Ports.PORT3, GearSetting.RATIO_18_1, False)
controller_1 = Controller(PRIMARY)
# --------------------------------------------
`;
  const EXAMPLES = [
    { id: "hello", title: "Hello, Rover! (Brain screen)", lesson: 9, scenario: "open", robot: "preset-rover", code: `from vex import *

brain = Brain()

brain.screen.print("Hello, I'm Rover!")
brain.screen.new_line()
brain.screen.print("Beep boop.")

# Draw Rover a face
brain.screen.set_fill_color(Color.YELLOW)
brain.screen.draw_circle(380, 150, 70)
brain.screen.set_fill_color(Color.BLACK)
brain.screen.draw_circle(355, 130, 9)
brain.screen.draw_circle(405, 130, 9)
brain.screen.set_pen_color(Color.BLACK)
brain.screen.draw_line(350, 180, 410, 180)

for i in range(5):
    brain.screen.set_cursor(5, 1)
    brain.screen.print("Blink", i + 1)
    wait(1, SECONDS)
` },
    { id: "square", title: "Drive a square", lesson: 10, scenario: "open", robot: "preset-rover", code: CONFIG + `
drivetrain.set_drive_velocity(50, PERCENT)
drivetrain.set_turn_velocity(30, PERCENT)

for side in range(4):
    drivetrain.drive_for(FORWARD, 600, MM)
    drivetrain.turn_for(RIGHT, 90, DEGREES)

brain.screen.print("I made it! Am I back at the start?")
` },
    { id: "pickup", title: "Pick up and move a cube", lesson: 11, scenario: "pickup", robot: "preset-rover", code: CONFIG + `
ARM_RATIO = 7

def arm_to(arm_degrees):
    arm_motor.spin_to_position(arm_degrees * ARM_RATIO, DEGREES)

def open_claw():
    claw_motor.spin_for(REVERSE, 90, DEGREES)

def close_claw():
    claw_motor.spin_for(FORWARD, 90, DEGREES)

# Setup
arm_motor.set_stopping(HOLD)
arm_motor.set_velocity(40, PERCENT)
arm_motor.set_position(0, DEGREES)
claw_motor.set_stopping(HOLD)
claw_motor.set_timeout(1, SECONDS)
drivetrain.set_drive_velocity(40, PERCENT)

# The mission
open_claw()
drivetrain.drive_for(FORWARD, 300, MM)    # drive up to the cube
close_claw()                              # grab it
arm_to(45)                                # lift it
drivetrain.turn_for(RIGHT, 180, DEGREES)  # turn around
drivetrain.drive_for(FORWARD, 300, MM)    # carry it
arm_to(0)                                 # lower it
open_claw()                               # let go
drivetrain.drive_for(REVERSE, 150, MM)    # back away

brain.screen.print("Delivery complete!")
` },
    { id: "driver", title: "Driver control (arcade)", lesson: 12, scenario: "open", robot: "preset-rover", code: CONFIG + `
def deadband(value, limit=5):
    if abs(value) < limit:
        return 0
    return value

arm_motor.set_stopping(HOLD)
claw_motor.set_stopping(HOLD)

while True:
    # Drive (arcade): left stick up/down, right stick left/right
    forward = deadband(controller_1.axis3.position())
    turn = deadband(controller_1.axis1.position())
    left_motor.spin(FORWARD, forward + turn, PERCENT)
    right_motor.spin(FORWARD, forward - turn, PERCENT)

    # Arm: R1 up, R2 down
    if controller_1.buttonR1.pressing():
        arm_motor.spin(FORWARD, 50, PERCENT)
    elif controller_1.buttonR2.pressing():
        arm_motor.spin(REVERSE, 50, PERCENT)
    else:
        arm_motor.stop()

    # Claw: L1 close, L2 open
    if controller_1.buttonL1.pressing():
        claw_motor.spin(FORWARD, 50, PERCENT)
    elif controller_1.buttonL2.pressing():
        claw_motor.spin(REVERSE, 50, PERCENT)
    else:
        claw_motor.stop()

    wait(20, MSEC)
` },
    { id: "mecanum", title: "Mecanum drive (sideways!)", lesson: 12, scenario: "open", robot: "preset-mecanum", code: `from vex import *

brain = Brain()

# ---------- Robot configuration: "Mecanum explorer" ----------
front_left = Motor(Ports.PORT1, GearSetting.RATIO_18_1, False)
front_right = Motor(Ports.PORT10, GearSetting.RATIO_18_1, True)
back_left = Motor(Ports.PORT11, GearSetting.RATIO_18_1, False)
back_right = Motor(Ports.PORT20, GearSetting.RATIO_18_1, True)
controller_1 = Controller(PRIMARY)
# ---------- end of robot configuration ----------

def drive(forward, strafe, turn):
    front_left.spin(FORWARD, forward + strafe + turn, PERCENT)
    front_right.spin(FORWARD, forward - strafe - turn, PERCENT)
    back_left.spin(FORWARD, forward - strafe + turn, PERCENT)
    back_right.spin(FORWARD, forward + strafe - turn, PERCENT)

# A little dance: forward, slide right, back, slide left
for forward, strafe in [(50, 0), (0, 50), (-50, 0), (0, -50)]:
    drive(forward, strafe, 0)
    wait(1.5, SECONDS)
drive(0, 0, 0)

brain.screen.print("Now drive me! Left stick slides, right stick turns.")
while True:
    drive(controller_1.axis3.position(), controller_1.axis4.position(), controller_1.axis1.position())
    wait(20, MSEC)
` },
    { id: "vacuum", title: "Robot vacuum (bumper)", lesson: 13, scenario: "maze", robot: "preset-rover", code: CONFIG.replace("controller_1 = Controller(PRIMARY)\n", "bumper_a = Bumper(brain.three_wire_port.a)\n") + `
drivetrain.set_drive_velocity(40, PERCENT)

for attempt in range(6):
    drivetrain.drive(FORWARD)
    while not bumper_a.pressing():
        wait(20, MSEC)
    drivetrain.stop()

    brain.screen.print("Bump!", attempt + 1)
    brain.screen.new_line()

    drivetrain.drive_for(REVERSE, 150, MM)
    drivetrain.turn_for(RIGHT, 120, DEGREES)
` },
    { id: "wall", title: "Stop before the wall", lesson: 13, scenario: "wall", robot: "preset-rover", code: CONFIG.replace("controller_1 = Controller(PRIMARY)\n", "distance_5 = Distance(Ports.PORT5)\n") + `
drivetrain.set_drive_velocity(50, PERCENT)

drivetrain.drive(FORWARD)
while distance_5.object_distance(MM) > 200:
    wait(20, MSEC)
drivetrain.stop()

brain.screen.print("Stopped at", distance_5.object_distance(MM), "mm")
` },
    { id: "sorter", title: "Color sorter", lesson: 13, scenario: "sorter", robot: "preset-rover", code: CONFIG.replace("controller_1 = Controller(PRIMARY)\n", "optical_6 = Optical(Ports.PORT6)\n") + `
claw_motor.set_timeout(1, SECONDS)
claw_motor.set_stopping(HOLD)
optical_6.set_light(LedStateType.ON)

brain.screen.print("Put a cube in my claw!")
while not optical_6.is_near_object():
    wait(20, MSEC)

claw_motor.spin_for(FORWARD, 90, DEGREES)   # grab
wait(0.5, SECONDS)

brain.screen.new_line()
if optical_6.color() == Color.RED:
    brain.screen.print("Red! Going left.")
    drivetrain.turn_for(LEFT, 90, DEGREES)
elif optical_6.color() == Color.BLUE:
    brain.screen.print("Blue! Going right.")
    drivetrain.turn_for(RIGHT, 90, DEGREES)
else:
    brain.screen.print("Hmm, not sure. Staying here.")

drivetrain.drive_for(FORWARD, 900, MM)
claw_motor.spin_for(REVERSE, 90, DEGREES)   # let go
` },
    { id: "smartsquare", title: "Perfect square (Inertial + SmartDrive)", lesson: 14, scenario: "open", robot: "preset-rover", code: `from vex import *

brain = Brain()

# ---------- Rover's configuration ----------
left_motor = Motor(Ports.PORT1, GearSetting.RATIO_18_1, False)
right_motor = Motor(Ports.PORT10, GearSetting.RATIO_18_1, True)
inertial_7 = Inertial(Ports.PORT7)
drivetrain = SmartDrive(left_motor, right_motor, inertial_7, 319.19, 295, 230, MM, 1)
# --------------------------------------------

brain.screen.print("Calibrating... don't touch!")
inertial_7.calibrate()
while inertial_7.is_calibrating():
    wait(50, MSEC)
brain.screen.clear_screen()
brain.screen.set_cursor(1, 1)
brain.screen.print("Ready!")

drivetrain.set_drive_velocity(50, PERCENT)
drivetrain.set_turn_velocity(30, PERCENT)

for heading in [90, 180, 270, 0]:
    drivetrain.drive_for(FORWARD, 600, MM)
    drivetrain.turn_to_heading(heading, DEGREES)

brain.screen.new_line()
brain.screen.print("Heading:", inertial_7.heading(DEGREES))
` },
    { id: "pstop", title: "Smooth stop (P-controller)", lesson: 15, scenario: "wall", robot: "preset-rover", code: CONFIG.replace("controller_1 = Controller(PRIMARY)\n", "distance_5 = Distance(Ports.PORT5)\n") + `
TARGET = 200    # mm from the wall
KP = 0.3        # tune me! Try 0.1, 0.3, 0.6, 1.5
MAX_SPEED = 60  # percent

while True:
    error = distance_5.object_distance(MM) - TARGET
    speed = error * KP
    speed = max(-MAX_SPEED, min(MAX_SPEED, speed))

    left_motor.spin(FORWARD, speed, PERCENT)
    right_motor.spin(FORWARD, speed, PERCENT)

    if abs(error) < 5:     # close enough!
        break
    wait(20, MSEC)

left_motor.stop()
right_motor.stop()
brain.screen.print("Parked perfectly!")
` },
    { id: "events", title: "Claw toggle + dashboard thread", lesson: 15, scenario: "pickup", robot: "preset-rover", code: CONFIG + `
claw_closed = False

def toggle_claw():
    global claw_closed
    if claw_closed:
        claw_motor.spin_for(REVERSE, 90, DEGREES)
        claw_closed = False
    else:
        claw_motor.spin_for(FORWARD, 90, DEGREES)
        claw_closed = True

def dashboard():
    while True:
        brain.screen.clear_screen()
        brain.screen.set_cursor(1, 1)
        brain.screen.print("Battery:", brain.battery.capacity(), "%")
        brain.screen.new_line()
        brain.screen.print("Claw closed:", claw_closed)
        brain.screen.new_line()
        brain.screen.print("Arm temp:", arm_motor.temperature(PERCENT), "%")
        wait(200, MSEC)

claw_motor.set_timeout(1, SECONDS)
controller_1.buttonA.pressed(toggle_claw)
Thread(dashboard)

# Driving runs in the main program while the dashboard updates
while True:
    forward = controller_1.axis3.position()
    turn = controller_1.axis1.position()
    left_motor.spin(FORWARD, forward + turn, PERCENT)
    right_motor.spin(FORWARD, forward - turn, PERCENT)
    wait(20, MSEC)
` },
    { id: "competition", title: "Competition template (Rover Rescue)", lesson: 17, scenario: "rescue", robot: "preset-rover", code: `from vex import *

brain = Brain()

# ---------- Rover's configuration ----------
left_motor = Motor(Ports.PORT1, GearSetting.RATIO_18_1, False)
right_motor = Motor(Ports.PORT10, GearSetting.RATIO_18_1, True)
inertial_7 = Inertial(Ports.PORT7)
drivetrain = SmartDrive(left_motor, right_motor, inertial_7, 319.19, 295, 230, MM, 1)
arm_motor = Motor(Ports.PORT8, GearSetting.RATIO_18_1, False)
claw_motor = Motor(Ports.PORT3, GearSetting.RATIO_18_1, False)
optical_6 = Optical(Ports.PORT6)
controller_1 = Controller(PRIMARY)
# --------------------------------------------

ARM_RATIO = 7


def arm_to(arm_degrees):
    arm_motor.spin_to_position(arm_degrees * ARM_RATIO, DEGREES)


def deadband(value, limit=5):
    if abs(value) < limit:
        return 0
    return value


def pre_autonomous():
    brain.screen.print("Calibrating...")
    inertial_7.calibrate()
    while inertial_7.is_calibrating():
        wait(50, MSEC)
    arm_motor.set_stopping(HOLD)
    arm_motor.set_position(0, DEGREES)
    claw_motor.set_stopping(HOLD)
    claw_motor.set_timeout(1, SECONDS)
    brain.screen.clear_screen()
    brain.screen.set_cursor(1, 1)
    brain.screen.print("Rover ready!")


def autonomous():
    drivetrain.set_drive_velocity(50, PERCENT)
    claw_motor.spin_for(REVERSE, 90, DEGREES)      # open
    drivetrain.drive_for(FORWARD, 500, MM)
    claw_motor.spin_for(FORWARD, 90, DEGREES)      # grab
    arm_to(20)
    if optical_6.color() == Color.RED:
        drivetrain.drive_for(FORWARD, 2050, MM)     # straight up to the red zone
    else:
        drivetrain.turn_to_heading(180, DEGREES)
        drivetrain.drive_for(FORWARD, 500, MM)      # back to base
    arm_to(0)
    claw_motor.spin_for(REVERSE, 90, DEGREES)      # release
    drivetrain.drive_for(REVERSE, 250, MM)


def driver_control():
    while True:
        forward = deadband(controller_1.axis3.position())
        turn = deadband(controller_1.axis1.position())
        left_motor.spin(FORWARD, forward + turn, PERCENT)
        right_motor.spin(FORWARD, forward - turn, PERCENT)

        if controller_1.buttonR1.pressing():
            arm_motor.spin(FORWARD, 50, PERCENT)
        elif controller_1.buttonR2.pressing():
            arm_motor.spin(REVERSE, 50, PERCENT)
        else:
            arm_motor.stop()

        if controller_1.buttonL1.pressing():
            claw_motor.spin(FORWARD, 50, PERCENT)
        elif controller_1.buttonL2.pressing():
            claw_motor.spin(REVERSE, 50, PERCENT)
        else:
            claw_motor.stop()

        wait(20, MSEC)


# Tell VEX which function is which
competition = Competition(driver_control, autonomous)

pre_autonomous()
` },
  ];


  const OVR = root.RoverRobots ? root.RoverRobots.PRESETS.find((p) => p.id === "preset-override") : null;
  if (OVR) EXAMPLES.push({ id: "override", title: "Override: competition template (auto scores 2 pins)", lesson: 17, scenario: "override", robot: "preset-override", code:
`from vex import *

brain = Brain()

${root.RoverRobots.configCode(OVR)}


def arm_to(arm_degrees):
    arm_motor.spin_to_position(arm_degrees * ARM_RATIO, DEGREES)


def pre_autonomous():
    brain.screen.print("Calibrating...")
    inertial_7.calibrate()
    while inertial_7.is_calibrating():
        wait(50, MSEC)
    arm_motor.set_stopping(HOLD)
    arm_motor.set_position(0, DEGREES)
    brain.screen.clear_screen()
    brain.screen.set_cursor(1, 1)
    brain.screen.print("Override bot ready!")


def autonomous():
    drivetrain.set_drive_velocity(50, PERCENT)
    drivetrain.set_turn_velocity(40, PERCENT)
    # 1. Score the preloaded red pin on our alliance goal, straight ahead
    drivetrain.drive_for(FORWARD, 500, MM)
    arm_to(15)                                # alliance goals are short
    intake_motor.spin_for(REVERSE, 1, TURNS)  # let go = score
    arm_to(0)
    # 2. Back up, turn left, and pick up the red pin in front of us
    #    (the Inertial Sensor's 0 degrees is the way we faced at the start)
    drivetrain.drive_for(REVERSE, 650, MM)
    drivetrain.turn_to_heading(270, DEGREES)
    intake_motor.spin_for(FORWARD, 1, TURNS)
    # 3. Stack it on the short neutral goal
    drivetrain.turn_to_heading(321, DEGREES)
    drivetrain.drive_for(FORWARD, 360, MM)
    arm_to(35)                                # neutral goals are taller
    intake_motor.spin_for(REVERSE, 1, TURNS)
    arm_to(0)


def deadband(value, limit=5):
    if abs(value) < limit:
        return 0
    return value


def driver_control():
    while True:
        forward = deadband(controller_1.axis3.position())
        turn = deadband(controller_1.axis1.position())
        left_drive.spin(FORWARD, forward + turn, PERCENT)
        right_drive.spin(FORWARD, forward - turn, PERCENT)
        # Arm: L1 up, L2 down
        if controller_1.buttonL1.pressing():
            arm_motor.spin(FORWARD, 70, PERCENT)
        elif controller_1.buttonL2.pressing():
            arm_motor.spin(REVERSE, 70, PERCENT)
        else:
            arm_motor.stop()
        # Intake: R1 picks up, R2 lets go (over a goal = score)
        if controller_1.buttonR1.pressing():
            intake_motor.spin(FORWARD, 100, PERCENT)
        elif controller_1.buttonR2.pressing():
            intake_motor.spin(REVERSE, 100, PERCENT)
        else:
            intake_motor.stop()
        wait(20, MSEC)


competition = Competition(driver_control, autonomous)

pre_autonomous()
` });
  const DRIVE_PROGRAMS = {
    arcade: EXAMPLES.find((e) => e.id === "driver").code,
    tank: EXAMPLES.find((e) => e.id === "driver").code
      .replace("# Drive (arcade): left stick up/down, right stick left/right\n    forward = deadband(controller_1.axis3.position())\n    turn = deadband(controller_1.axis1.position())\n    left_motor.spin(FORWARD, forward + turn, PERCENT)\n    right_motor.spin(FORWARD, forward - turn, PERCENT)",
               "# Drive (tank): each stick drives one side\n    left_motor.spin(FORWARD, deadband(controller_1.axis3.position()), PERCENT)\n    right_motor.spin(FORWARD, deadband(controller_1.axis2.position()), PERCENT)"),
  };

  root.RoverExamples = { EXAMPLES, DRIVE_PROGRAMS };
})(typeof window !== "undefined" ? window : globalThis);
