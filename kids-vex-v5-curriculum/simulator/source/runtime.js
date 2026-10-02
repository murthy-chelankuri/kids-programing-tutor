/* Rover Simulator: runs VEXcode-style Python with Skulpt and connects it to the simulator. */
(function (root) {
  // ---------------------------------------------------------------- the `vex` module (Python)
  const VEX_PY = String.raw`
import _sim
import math

FORWARD = "FORWARD"; REVERSE = "REVERSE"; LEFT = "LEFT"; RIGHT = "RIGHT"
MM = "MM"; INCHES = "INCHES"; CM = "CM"; DEGREES = "DEGREES"; TURNS = "TURNS"
PERCENT = "PERCENT"; RPM = "RPM"; DPS = "DPS"; VOLT = "VOLT"; AMP = "AMP"; CELSIUS = "CELSIUS"; FAHRENHEIT = "FAHRENHEIT"
SECONDS = "SECONDS"; MSEC = "MSEC"; HOLD = "hold"; BRAKE = "brake"; COAST = "coast"
PRIMARY = "PRIMARY"; PARTNER = "PARTNER"; XAXIS = "X"; YAXIS = "Y"; ZAXIS = "Z"

class Ports:
    PORT1 = 1; PORT2 = 2; PORT3 = 3; PORT4 = 4; PORT5 = 5; PORT6 = 6; PORT7 = 7
    PORT8 = 8; PORT9 = 9; PORT10 = 10; PORT11 = 11; PORT12 = 12; PORT13 = 13; PORT14 = 14
    PORT15 = 15; PORT16 = 16; PORT17 = 17; PORT18 = 18; PORT19 = 19; PORT20 = 20; PORT21 = 21

class GearSetting:
    RATIO_36_1 = 100; RATIO_18_1 = 200; RATIO_6_1 = 600
    RATIO36_1 = 100; RATIO18_1 = 200; RATIO6_1 = 600

class Color:
    RED = "RED"; GREEN = "GREEN"; BLUE = "BLUE"; YELLOW = "YELLOW"; ORANGE = "ORANGE"; PURPLE = "PURPLE"
    WHITE = "WHITE"; BLACK = "BLACK"; CYAN = "CYAN"; TRANSPARENT = "TRANSPARENT"

class LedStateType:
    ON = "ON"; OFF = "OFF"

class FontType:
    MONO12 = 12; MONO15 = 15; MONO20 = 20; MONO30 = 30; MONO40 = 40; MONO60 = 60
    PROP20 = 20; PROP30 = 30; PROP40 = 40; PROP60 = 60

def _sign(d):
    if d == REVERSE or d == LEFT:
        return -1
    return 1

def _deg(v, units):
    if units == TURNS:
        return v * 360.0
    return v

def _sec(t, units):
    if units == MSEC:
        return t / 1000.0
    return t

def _mm(v, units):
    if units == INCHES:
        return v * 25.4
    if units == CM:
        return v * 10.0
    return v

def wait(t, units=SECONDS):
    _sim.sleep_ms(_sec(t, units) * 1000.0)

sleep = wait

def _fmt(a):
    if isinstance(a, float):
        return "%.2f" % a
    if a is True:
        return "True"
    if a is False:
        return "False"
    return str(a)

class Motor:
    def __init__(self, port, *args):
        gear = 200
        rev = False
        for a in args:
            if a is True or a is False:
                rev = a
            elif a == 100 or a == 200 or a == 600:
                gear = a
        self.port = port
        self._gear = gear
        self._vel = 50.0
        _sim.motor_cmd(port, "setup", gear, rev)
    def _pct(self, v, units):
        if units == RPM:
            return v * 100.0 / self._gear
        return v
    def set_velocity(self, v, units=PERCENT):
        self._vel = self._pct(v, units)
    def set_stopping(self, mode):
        _sim.motor_cmd(self.port, "stopping", mode, 0)
    def set_timeout(self, t, units=SECONDS):
        _sim.motor_cmd(self.port, "timeout", _sec(t, units), 0)
    def set_max_torque(self, v, units=PERCENT):
        _sim.motor_cmd(self.port, "torque", v, 0)
    def set_position(self, v, units=DEGREES):
        _sim.motor_cmd(self.port, "setpos", _deg(v, units), 0)
    def reset_position(self):
        self.set_position(0)
    def set_reversed(self, r):
        _sim.motor_cmd(self.port, "reversed", r, 0)
    def spin(self, direction, velocity=None, units=PERCENT):
        v = self._vel if velocity is None else self._pct(velocity, units)
        _sim.motor_cmd(self.port, "spin", _sign(direction) * v, 0)
    def stop(self, mode=None):
        _sim.motor_cmd(self.port, "stop", mode, 0)
    def spin_for(self, direction, amount, units=DEGREES, velocity=None, units_v=PERCENT, wait=True):
        v = self._vel if velocity is None else self._pct(velocity, units_v)
        target = self.position(DEGREES) + _sign(direction) * _deg(amount, units)
        _sim.motor_cmd(self.port, "target", target, v)
        if wait:
            return _sim.wait_motors([self.port], None)
        return True
    def spin_to_position(self, pos, units=DEGREES, velocity=None, units_v=PERCENT, wait=True):
        v = self._vel if velocity is None else self._pct(velocity, units_v)
        _sim.motor_cmd(self.port, "target", _deg(pos, units), v)
        if wait:
            return _sim.wait_motors([self.port], None)
        return True
    def position(self, units=DEGREES):
        p = _sim.motor_get(self.port, "pos")
        if units == TURNS:
            return p / 360.0
        return p
    def velocity(self, units=PERCENT):
        if units == RPM:
            return _sim.motor_get(self.port, "rpm")
        return _sim.motor_get(self.port, "vel")
    def is_done(self):
        return _sim.motor_get(self.port, "done")
    def is_spinning(self):
        return _sim.motor_get(self.port, "spinning")
    def temperature(self, units=PERCENT):
        t = _sim.motor_get(self.port, "temp")
        if units == CELSIUS:
            return 20 + t * 0.5
        return t
    def current(self, units=AMP):
        return _sim.motor_get(self.port, "current")
    def torque(self, units="NM"):
        return _sim.motor_get(self.port, "torque")
    def installed(self):
        return True

class MotorGroup:
    def __init__(self, *motors):
        self.motors = list(motors)
    def spin(self, direction, velocity=None, units=PERCENT):
        for m in self.motors:
            m.spin(direction, velocity, units)
    def stop(self, mode=None):
        for m in self.motors:
            m.stop(mode)
    def set_velocity(self, v, units=PERCENT):
        for m in self.motors:
            m.set_velocity(v, units)
    def set_stopping(self, mode):
        for m in self.motors:
            m.set_stopping(mode)
    def spin_for(self, direction, amount, units=DEGREES, velocity=None, units_v=PERCENT, wait=True):
        for m in self.motors:
            m.spin_for(direction, amount, units, velocity, units_v, False)
        if wait:
            return _sim.wait_motors([m.port for m in self.motors], None)
        return True
    def position(self, units=DEGREES):
        return self.motors[0].position(units)
    def set_position(self, v, units=DEGREES):
        for m in self.motors:
            m.set_position(v, units)
    def set_timeout(self, t, units=SECONDS):
        for m in self.motors:
            m.set_timeout(t, units)
    def set_max_torque(self, v, units=PERCENT):
        for m in self.motors:
            m.set_max_torque(v, units)
    def spin_to_position(self, pos, units=DEGREES, velocity=None, units_v=PERCENT, wait=True):
        for m in self.motors:
            m.spin_to_position(pos, units, velocity, units_v, False)
        if wait:
            return _sim.wait_motors([m.port for m in self.motors], None)
        return True
    def velocity(self, units=PERCENT):
        return self.motors[0].velocity(units)
    def is_done(self):
        for m in self.motors:
            if not m.is_done():
                return False
        return True
    def is_spinning(self):
        return not self.is_done()
    def count(self):
        return len(self.motors)

class DriveTrain:
    def __init__(self, left, right, wheel_travel=300, track_width=320, wheel_base=320, units=MM, external_gear_ratio=1.0):
        self.l = left
        self.r = right
        self.wt = _mm(wheel_travel, units)
        self.tw = _mm(track_width, units)
        self.ratio = external_gear_ratio
        self._dv = 50.0
        self._tv = 50.0
        self._timeout = None
    def _ports(self):
        ps = []
        for g in (self.l, self.r):
            if isinstance(g, MotorGroup):
                ps = ps + [m.port for m in g.motors]
            else:
                ps.append(g.port)
        return ps
    def set_drive_velocity(self, v, units=PERCENT):
        self._dv = v
    def set_turn_velocity(self, v, units=PERCENT):
        self._tv = v
    def set_stopping(self, mode):
        self.l.set_stopping(mode)
        self.r.set_stopping(mode)
    def set_timeout(self, t, units=SECONDS):
        self._timeout = _sec(t, units)
    def _deg_for(self, mm):
        return mm / self.wt * 360.0 * self.ratio
    def drive_for(self, direction, distance, units=INCHES, velocity=None, units_v=PERCENT, wait=True):
        d = self._deg_for(_mm(distance, units)) * _sign(direction)
        v = self._dv if velocity is None else velocity
        self.l.spin_for(FORWARD, d, DEGREES, v, PERCENT, False)
        self.r.spin_for(FORWARD, d, DEGREES, v, PERCENT, False)
        if wait:
            return _sim.wait_motors(self._ports(), self._timeout)
        return True
    def turn_for(self, direction, angle, units=DEGREES, velocity=None, units_v=PERCENT, wait=True):
        arc = angle / 360.0 * math.pi * self.tw
        d = self._deg_for(arc)
        if direction == LEFT:
            d = -d
        v = self._tv if velocity is None else velocity
        self.l.spin_for(FORWARD, d, DEGREES, v, PERCENT, False)
        self.r.spin_for(FORWARD, -d, DEGREES, v, PERCENT, False)
        if wait:
            return _sim.wait_motors(self._ports(), self._timeout)
        return True
    def drive(self, direction, velocity=None, units=PERCENT):
        v = self._dv if velocity is None else velocity
        self.l.spin(direction, v, PERCENT)
        self.r.spin(direction, v, PERCENT)
    def turn(self, direction, velocity=None, units=PERCENT):
        v = self._tv if velocity is None else velocity
        if direction == RIGHT:
            self.l.spin(FORWARD, v, PERCENT)
            self.r.spin(REVERSE, v, PERCENT)
        else:
            self.l.spin(REVERSE, v, PERCENT)
            self.r.spin(FORWARD, v, PERCENT)
    def arcade(self, drive_power, turn_power, units=PERCENT):
        self.l.spin(FORWARD, drive_power + turn_power, PERCENT)
        self.r.spin(FORWARD, drive_power - turn_power, PERCENT)
    def stop(self, mode=None):
        self.l.stop(mode)
        self.r.stop(mode)
    def is_done(self):
        return self.l.is_done() and self.r.is_done()
    def is_moving(self):
        return not self.is_done()
    def heading(self, units=DEGREES):
        diff = (self.l.position(DEGREES) - self.r.position(DEGREES)) / 2.0
        mm = diff / 360.0 * self.wt / self.ratio
        return (mm / (math.pi * self.tw) * 360.0) % 360
    def rotation(self, units=DEGREES):
        diff = (self.l.position(DEGREES) - self.r.position(DEGREES)) / 2.0
        mm = diff / 360.0 * self.wt / self.ratio
        return mm / (math.pi * self.tw) * 360.0
    def turn_to_heading(self, h, units=DEGREES, velocity=None, units_v=PERCENT, wait=True):
        err = ((h - self.heading() + 540) % 360) - 180
        if err >= 0:
            return self.turn_for(RIGHT, err, DEGREES, velocity, units_v, wait)
        return self.turn_for(LEFT, -err, DEGREES, velocity, units_v, wait)
    def turn_to_rotation(self, r, units=DEGREES, velocity=None, units_v=PERCENT, wait=True):
        err = r - self.rotation()
        if err >= 0:
            return self.turn_for(RIGHT, err, DEGREES, velocity, units_v, wait)
        return self.turn_for(LEFT, -err, DEGREES, velocity, units_v, wait)

class SmartDrive(DriveTrain):
    def __init__(self, left, right, gyro, wheel_travel=300, track_width=320, wheel_base=320, units=MM, external_gear_ratio=1.0):
        DriveTrain.__init__(self, left, right, wheel_travel, track_width, wheel_base, units, external_gear_ratio)
        self.g = gyro
    def heading(self, units=DEGREES):
        return self.g.heading()
    def rotation(self, units=DEGREES):
        return self.g.rotation()
    def set_heading(self, v, units=DEGREES):
        self.g.set_heading(v)
    def set_rotation(self, v, units=DEGREES):
        self.g.set_rotation(v)
    def _turn_to_rot(self, target, velocity):
        v = self._tv if velocity is None else velocity
        t0 = _sim.now()
        while True:
            err = target - self.g.rotation()
            if abs(err) < 0.8:
                break
            if self._timeout is not None and _sim.now() - t0 > self._timeout:
                break
            sp = min(v, max(4.0, abs(err) * 1.1))
            if err > 0:
                self.l.spin(FORWARD, sp, PERCENT)
                self.r.spin(REVERSE, sp, PERCENT)
            else:
                self.l.spin(REVERSE, sp, PERCENT)
                self.r.spin(FORWARD, sp, PERCENT)
            wait(10, MSEC)
        self.stop()
        wait(60, MSEC)
        return True
    def turn_for(self, direction, angle, units=DEGREES, velocity=None, units_v=PERCENT, wait=True):
        d = angle if direction == RIGHT else -angle
        return self._turn_to_rot(self.g.rotation() + d, velocity)
    def turn_to_heading(self, h, units=DEGREES, velocity=None, units_v=PERCENT, wait=True):
        err = ((h - self.g.heading() + 540) % 360) - 180
        return self._turn_to_rot(self.g.rotation() + err, velocity)
    def turn_to_rotation(self, r, units=DEGREES, velocity=None, units_v=PERCENT, wait=True):
        return self._turn_to_rot(r, velocity)

class Inertial:
    def __init__(self, port=None):
        self.port = port
        _sim.sensor_setup("inertial", port)
    def calibrate(self):
        _sim.inertial("calibrate", 0)
    def is_calibrating(self):
        return _sim.inertial_get("calibrating", self.port)
    def heading(self, units=DEGREES):
        return _sim.inertial_get("heading", self.port)
    def rotation(self, units=DEGREES):
        return _sim.inertial_get("rotation", self.port)
    def set_heading(self, v, units=DEGREES):
        _sim.inertial("set_heading", v)
    def set_rotation(self, v, units=DEGREES):
        _sim.inertial("set_rotation", v)
    def reset_heading(self):
        self.set_heading(0)
    def reset_rotation(self):
        self.set_rotation(0)
    def installed(self):
        return True

Gyro = Inertial

class Distance:
    def __init__(self, port):
        self.port = port
        _sim.sensor_setup("distance", port)
    def object_distance(self, units=MM):
        d = _sim.sensor("distance", self.port)
        if d >= 9999:
            return 9999
        if units == INCHES:
            return d / 25.4
        return d
    def is_object_detected(self):
        return _sim.sensor("distance", self.port) < 9999
    def object_size(self):
        return "MEDIUM" if self.is_object_detected() else "NONE"
    def object_velocity(self):
        return 0
    def installed(self):
        return True

class Optical:
    def __init__(self, port):
        self.port = port
        _sim.sensor_setup("optical", port)
    def set_light(self, state):
        pass
    def set_light_power(self, value, units=PERCENT):
        pass
    def color(self):
        return _sim.sensor("optical_color", self.port)
    def hue(self):
        return _sim.sensor("optical_hue", self.port)
    def brightness(self):
        return _sim.sensor("optical_brightness", self.port)
    def is_near_object(self):
        return _sim.sensor("optical_near", self.port)
    def object_detected(self, callback):
        _sim.on("optical", self.port, callback)
    def installed(self):
        return True

class Bumper:
    def __init__(self, port):
        self.port = port
        _sim.sensor_setup("bumper", port)
    def pressing(self):
        return _sim.sensor("bumper", self.port)
    def pressed(self, callback):
        _sim.on("bumper", self.port, callback)
    def released(self, callback):
        _sim.on("bumper_up", self.port, callback)

class Limit(Bumper):
    def __init__(self, port):
        self.port = port
        _sim.sensor_setup("limit", port)

class _ThreeWire:
    a = "A"; b = "B"; c = "C"; d = "D"; e = "E"; f = "F"; g = "G"; h = "H"

class _Screen:
    def print(self, *args, **kw):
        _sim.screen("print", [" ".join([_fmt(a) for a in args])])
    def print_at(self, *args, **kw):
        x = kw.get("x", 0)
        y = kw.get("y", 20)
        _sim.screen("print_at", [" ".join([_fmt(a) for a in args]), x, y])
    def set_cursor(self, row, col):
        _sim.screen("cursor", [row, col])
    def next_row(self):
        _sim.screen("newline", [])
    def new_line(self):
        _sim.screen("newline", [])
    def clear_screen(self, color=None):
        _sim.screen("clear", [color])
    def clear_row(self, row=None, color=None):
        _sim.screen("clear_row", [row])
    def clear_line(self, row=None, color=None):
        _sim.screen("clear_row", [row])
    def set_pen_color(self, c):
        _sim.screen("pen", [c])
    def set_fill_color(self, c):
        _sim.screen("fill", [c])
    def set_pen_width(self, w):
        _sim.screen("width", [w])
    def set_font(self, f):
        _sim.screen("font", [f])
    def draw_pixel(self, x, y):
        _sim.screen("rect", [x, y, 1, 1, None])
    def draw_line(self, x1, y1, x2, y2):
        _sim.screen("line", [x1, y1, x2, y2])
    def draw_rectangle(self, x, y, w, h, color=None):
        _sim.screen("rect", [x, y, w, h, color])
    def draw_circle(self, x, y, r, color=None):
        _sim.screen("circle", [x, y, r, color])
    def pressed(self, callback):
        _sim.on("screen", 0, callback)
    def released(self, callback):
        _sim.on("screen_up", 0, callback)
    def pressing(self):
        return _sim.screen_get("pressing")
    def x_position(self):
        return _sim.screen_get("x")
    def y_position(self):
        return _sim.screen_get("y")
    def render(self):
        return True

class _Battery:
    def capacity(self, units=PERCENT):
        return 96
    def voltage(self, units=VOLT):
        return 12.8
    def current(self, units=AMP):
        return 1.2
    def temperature(self, units=PERCENT):
        return 30

class _Timer:
    def __init__(self):
        self._t0 = _sim.now()
    def time(self, units=MSEC):
        t = _sim.now() - self._t0
        if units == SECONDS:
            return t
        return t * 1000.0
    def value(self):
        return _sim.now() - self._t0
    def clear(self):
        self._t0 = _sim.now()
    def reset(self):
        self._t0 = _sim.now()

class Brain:
    def __init__(self):
        self.screen = _Screen()
        self.battery = _Battery()
        self.timer = _Timer()
        self.three_wire_port = _ThreeWire()
    def program_stop(self):
        _sim.stop_program()

class _Axis:
    def __init__(self, n):
        self.n = n
    def position(self, units=PERCENT):
        return _sim.ctrl("axis", self.n)
    def value(self):
        return _sim.ctrl("axis", self.n)
    def changed(self, callback):
        pass

class _Button:
    def __init__(self, name):
        self.name = name
    def pressing(self):
        return _sim.ctrl("button", self.name)
    def pressed(self, callback):
        _sim.on("button", self.name, callback)
    def released(self, callback):
        _sim.on("button_up", self.name, callback)

class _CtrlScreen:
    def print(self, *args, **kw):
        _sim.ctrl_screen("print", " ".join([_fmt(a) for a in args]), 0)
    def set_cursor(self, row, col):
        _sim.ctrl_screen("cursor", row, col)
    def clear_screen(self):
        _sim.ctrl_screen("clear", "", 0)
    def clear_row(self, row=None):
        _sim.ctrl_screen("clear_row", "", row if row is not None else 0)
    def next_row(self):
        _sim.ctrl_screen("newline", "", 0)
    def new_line(self):
        _sim.ctrl_screen("newline", "", 0)

class Controller:
    def __init__(self, kind=PRIMARY):
        self.axis1 = _Axis(1); self.axis2 = _Axis(2); self.axis3 = _Axis(3); self.axis4 = _Axis(4)
        for n in ["L1", "L2", "R1", "R2", "Up", "Down", "Left", "Right", "X", "Y", "A", "B"]:
            setattr(self, "button" + n, _Button(n))
        self.screen = _CtrlScreen()
    def rumble(self, pattern):
        _sim.rumble(pattern)

class Thread:
    def __init__(self, callback, args=None):
        _sim.spawn(callback)
    def stop(self):
        pass
    @staticmethod
    def sleep_for(t, units=MSEC):
        wait(t, units)

class Competition:
    def __init__(self, driver_control, autonomous):
        _sim.competition(driver_control, autonomous)
    def is_autonomous(self):
        return _sim.comp_state() == "auton"
    def is_driver_control(self):
        return _sim.comp_state() == "driver"
    def is_enabled(self):
        return _sim.comp_state() != ""
    def is_competition_switch(self):
        return False
    def is_field_control(self):
        return False
`;

  const STOP = { __roverStop: true };

  // ---------------------------------------------------------------- runtime
  class Runtime {
    constructor(sim, hooks) {
      this.sim = sim;
      this.hooks = hooks;           // { out(text, kind), status(text), screenOp(op,args), ctrlScreen(op,a,b), rumble(p), compPhase(phase, secs) }
      this.running = false;
      this.tasks = new Set();
      this.handlers = [];
      this.compFns = null;
      this.ctrl = { axis: { 1: 0, 2: 0, 3: 0, 4: 0 }, button: {} };
      this.prevButtons = {};
      this.prevBumper = false;
      this.prevOptical = false;
      this.screenState = { pressing: false, x: 0, y: 0 };
      this.generation = 0;
      root.__rover = this;
    }
    simModule() {
      return `var $builtinmodule = function (name) {
        var R = window.__rover, mod = {};
        var js = Sk.ffi.remapToJs, py = Sk.ffi.remapToPy;
        function f(fn) { return new Sk.builtin.func(fn); }
        function pyval(v) { if (v === undefined || v === null) return Sk.builtin.none.none$; return py(v); }
        mod.sleep_ms = f(function (ms) { return R.sleepSusp(js(ms)); });
        mod.now = f(function () { return new Sk.builtin.float_(R.sim.t); });
        mod.motor_cmd = f(function (port, kind, a, b) { R.sim.motorCmd(js(port), js(kind), js(a), js(b)); return Sk.builtin.none.none$; });
        mod.motor_get = f(function (port, what) { return pyval(R.sim.motorGet(js(port), js(what))); });
        mod.wait_motors = f(function (ports, timeout) { return R.waitSusp(js(ports), js(timeout)); });
        mod.sensor = f(function (kind, port) { return pyval(R.sensor(js(kind), js(port))); });
        mod.inertial = f(function (cmd, v) { R.sim.inertialCmd(js(cmd), js(v)); return Sk.builtin.none.none$; });
        mod.inertial_get = f(function (what, port) { var p = port === undefined ? null : js(port); return pyval(R.sim.inertialGet(js(what), p)); });
        mod.sensor_setup = f(function (type, port) { R.sim.sensorSetup(js(type), js(port)); return Sk.builtin.none.none$; });
        mod.ctrl = f(function (kind, key) { var k = js(kind), n = js(key); return pyval(k === "axis" ? Math.round(R.ctrl.axis[n] || 0) : !!R.ctrl.button[n]); });
        mod.ctrl_screen = f(function (op, a, b) { R.hooks.ctrlScreen(js(op), js(a), js(b)); return Sk.builtin.none.none$; });
        mod.screen = f(function (op, args) { R.hooks.screenOp(js(op), js(args)); return Sk.builtin.none.none$; });
        mod.screen_get = f(function (what) { return pyval(R.screenState[js(what)]); });
        mod.on = f(function (kind, key, fn) { R.handlers.push({ kind: js(kind), key: js(key), fn: fn }); return Sk.builtin.none.none$; });
        mod.spawn = f(function (fn) { R.spawn(fn, "thread"); return Sk.builtin.none.none$; });
        mod.competition = f(function (d, a) { R.compFns = { driver: d, auton: a }; return Sk.builtin.none.none$; });
        mod.comp_state = f(function () { return pyval(R.sim.phase || ""); });
        mod.rumble = f(function (p) { R.hooks.rumble(js(p)); return Sk.builtin.none.none$; });
        mod.stop_program = f(function () { R.stop(); throw R.STOP; });
        return mod;
      };`;
    }
    get STOP() { return STOP; }
    sleepSusp(ms) {
      const gen = this.generation;
      return new Sk.misceval.promiseToSuspension(new Promise((res, rej) => {
        setTimeout(() => (gen === this.generation ? res(Sk.builtin.none.none$) : rej(STOP)), Math.max(0, ms));
      }));
    }
    waitSusp(ports, timeout) {
      const gen = this.generation;
      return new Sk.misceval.promiseToSuspension(this.sim.waitMotors(ports, timeout).then((ok) => {
        if (gen !== this.generation) throw STOP;
        return ok ? Sk.builtin.bool.true$ : Sk.builtin.bool.false$;
      }));
    }
    sensor(kind, port) {
      const s = this.sim;
      if (kind === "distance") return s.distance(port);
      if (kind === "optical_color") return s.optical("color", port);
      if (kind === "optical_hue") return s.optical("hue", port);
      if (kind === "optical_brightness") return s.optical("brightness", port);
      if (kind === "optical_near") return s.optical("near", port);
      if (kind === "bumper") return s.bumper(port);
      return 0;
    }
    configure() {
      const self = this;
      Sk.configure({
        output: (t) => this.hooks.out(t, "out"),
        read: (f) => {
          if (f === "src/lib/_sim.js") return self.simModule();
          if (f === "src/lib/vex.py" || f === "src/lib/vex/__init__.py") return VEX_PY;
          if (Sk.builtinFiles && Sk.builtinFiles.files[f] !== undefined) return Sk.builtinFiles.files[f];
          throw "File not found: '" + f + "'";
        },
        __future__: Sk.python3, yieldLimit: 40, killableWhile: true, killableFor: true, execLimit: null,
      });
    }
    handlers_() {
      const gen = this.generation;
      return { "*": () => { if (gen !== this.generation) throw STOP; } };
    }
    spawn(fn, label, task) {
      const gen = this.generation;
      const t = task || { label, killed: false };
      this.tasks.add(t);
      const h = { "*": () => { if (gen !== this.generation || t.killed) throw STOP; } };
      const p = Sk.misceval.asyncToPromise(() => Sk.misceval.callsimOrSuspendArray(fn, []), h)
        .catch((e) => this.reportError(e))
        .finally(() => { this.tasks.delete(t); this.checkDone(); });
      t.promise = p;
      return t;
    }
    reportError(e) {
      const inner = e && (e.nativeError || (e.args && e.args.v && e.args.v[0] && e.args.v[0].nativeError));
      if (e === STOP || (e && e.__roverStop) || inner === STOP || (inner && inner.__roverStop) || /\[object Object\]/.test(String(e))) return;
      let msg = e && e.toString ? e.toString() : String(e);
      let line = null;
      if (e && e.traceback && e.traceback.length) {
        const tb = e.traceback.find((x) => x.filename && x.filename.indexOf("main") === 0) || e.traceback[0];
        line = tb.lineno;
      }
      msg = msg.replace(/ on line \d+$/, "");
      this.hooks.out((line ? "Line " + line + ": " : "") + msg + "\n", "error", line);
      this.hooks.error && this.hooks.error(line);
    }
    run(code, opts = {}) {
      this.stop(true);
      this.opts = opts;
      this.generation++;
      this.running = true;
      this.mainDone = false;
      this.handlers = [];
      this.prevSensor = {};
      this.compFns = null;
      this.sim.phase = null;
      this.configure();
      this.hooks.status("running");
      const gen = this.generation;
      const t = { label: "main", killed: false };
      this.tasks.add(t);
      if (opts.timeLimit) this.startTimeLimit(gen, opts.timeLimit);
      Sk.misceval.asyncToPromise(() => Sk.importMainWithBody("main", false, code, true), this.handlers_())
        .then(() => { if (gen === this.generation && this.compFns && !opts.timeLimit) this.runMatch(gen, opts.phases); })
        .catch((e) => this.reportError(e))
        .finally(() => { this.tasks.delete(t); if (gen === this.generation) { this.mainDone = true; this.checkDone(); } });
    }
    async runMatch(gen, phases) {
      phases = phases || [{ name: "auton", fn: "auton", secs: 15 }, { name: "pause", secs: 1.2 }, { name: "driver", fn: "driver", secs: 105 }];
      const sleep = (s) => new Promise((r) => setTimeout(r, s * 1000));
      this.matchActive = true;
      for (const ph of phases) {
        if (gen !== this.generation) return;
        if (!ph.fn) { this.sim.phase = null; this.hooks.compPhase(ph.name, ph.secs); await sleep(ph.secs); continue; }
        this.sim.phase = ph.name; this.sim.phaseLeft = ph.secs;
        this.hooks.compPhase(ph.name, ph.secs);
        const task = this.spawn(this.compFns[ph.fn], ph.name);
        const t0 = Date.now();
        while (gen === this.generation && Date.now() - t0 < ph.secs * 1000) {
          await sleep(0.1);
          this.sim.phaseLeft = ph.secs - (Date.now() - t0) / 1000;
          this.hooks.compPhase(ph.name, this.sim.phaseLeft);
        }
        task.killed = true;
        this.sim.stopAll();
      }
      if (gen === this.generation) this.matchEnd(gen);
    }
    startTimeLimit(gen, lim) {
      // for programs without Competition(): run them as one timed phase (e.g. Driver Skills)
      this.sim.phase = lim.phase; this.sim.phaseLeft = lim.secs; this.matchActive = true;
      const t0 = Date.now();
      const iv = setInterval(() => {
        if (gen !== this.generation) { clearInterval(iv); return; }
        const left = lim.secs - (Date.now() - t0) / 1000;
        this.sim.phaseLeft = left; this.hooks.compPhase(lim.phase, left);
        if (left <= 0) { clearInterval(iv); this.matchEnd(gen); }
      }, 100);
    }
    matchEnd(gen) {
      if (gen !== this.generation) return;
      this.sim.phase = null; this.matchActive = false;
      this.generation++;                       // stop every running task
      this.tasks.forEach((t) => (t.killed = true)); this.tasks.clear(); this.handlers = [];
      this.sim.stopAll();
      this.running = false;
      this.hooks.compPhase("end", 0);
      this.hooks.matchOver && this.hooks.matchOver();
      this.hooks.status("finished");
    }
    checkDone() {
      if (!this.running) return;
      if (this.mainDone && this.tasks.size === 0 && !this.matchActive && this.handlers.length === 0) {
        this.running = false;
        this.hooks.status("finished");
      } else if (this.mainDone && this.tasks.size === 0 && !this.matchActive) {
        this.hooks.status("waiting");
      }
    }
    stop(silent) {
      this.generation++;
      this.tasks.forEach((t) => (t.killed = true));
      this.tasks.clear();
      this.handlers = [];
      this.matchActive = false;
      this.sim.phase = null;
      this.sim.stopAll();
      if (this.running && !silent) this.hooks.status("stopped");
      this.running = false;
      this.hooks.compPhase(null, 0);
    }
    // called every frame by the UI: fire edge-triggered events
    tick() {
      if (!this.running) { this.prevButtons = { ...this.ctrl.button }; return; }
      const fire = (kind, key) => this.handlers.filter((h) => h.kind === kind && (h.key === key || key === undefined)).forEach((h) => this.spawn(h.fn, kind));
      for (const n of ["L1", "L2", "R1", "R2", "Up", "Down", "Left", "Right", "X", "Y", "A", "B"]) {
        const now = !!this.ctrl.button[n], was = !!this.prevButtons[n];
        if (now && !was) fire("button", n);
        if (!now && was) fire("button_up", n);
      }
      this.prevButtons = { ...this.ctrl.button };
      this.prevSensor = this.prevSensor || {};
      for (const h of this.handlers) {
        let now;
        if (h.kind === "bumper" || h.kind === "bumper_up") now = this.sim.bumper(h.key);
        else if (h.kind === "optical") now = this.sim.optical("near", h.key);
        else continue;
        const k = h.kind + ":" + h.key, was = !!this.prevSensor[k];
        if ((h.kind === "bumper" || h.kind === "optical") && now && !was) this.spawn(h.fn, h.kind);
        if (h.kind === "bumper_up" && !now && was) this.spawn(h.fn, h.kind);
        this.prevSensor[k] = now;
      }
    }
    screenPress(x, y, down) {
      this.screenState = { pressing: down, x: Math.round(x), y: Math.round(y) };
      if (!this.running) return;
      this.handlers.filter((h) => h.kind === (down ? "screen" : "screen_up")).forEach((h) => this.spawn(h.fn, "screen"));
    }
  }

  root.RoverRuntime = { Runtime, VEX_PY };
})(typeof window !== "undefined" ? window : globalThis);
