import * as CANNON from 'cannon-es';

export interface DriveInput {
  forward: boolean;
  backward: boolean;
  left: boolean;
  right: boolean;
  boost: boolean;
  hop: boolean;
}

export interface LetterPropState {
  char: string;
  color: string;
  body: CANNON.Body;
  homePos: [number, number, number];
  size: [number, number, number];
}

export interface SimplePropState {
  body: CANNON.Body;
  homePos: [number, number, number];
  homeYaw: number;
}

export interface RampSpec {
  id: string;
  position: [number, number, number];
  size: [number, number, number]; // [width, height, length]
  rotationY: number;
  slopeX: number; // radians tilt around local X
  accent: string;
}

export const DESK_HALF_W = 50;
export const DESK_HALF_D = 40;
export const ROVER_SPAWN: [number, number, number] = [0, 1.1, 17];
export const GOAL_CENTER: [number, number, number] = [0, 0, 29];

// Two crisp textbook-styled jump ramps with matching physics colliders
export const DESK_RAMPS: RampSpec[] = [
  {
    id: 'blueocean-ramp',
    position: [-19, 0.25, 4],
    size: [5.5, 0.5, 7.5],
    rotationY: 0.35,
    slopeX: -0.26,
    accent: '#d97706',
  },
  {
    id: 'fast-ramp',
    position: [19, 0.25, 4],
    size: [5.5, 0.5, 7.5],
    rotationY: -0.35,
    slopeX: -0.26,
    accent: '#0891b2',
  },
];

const LETTER_SPECS: { char: string; color: string }[] = [
  { char: 'N', color: '#e11d48' },
  { char: 'A', color: '#ea580c' },
  { char: 'S', color: '#d97706' },
  { char: 'H', color: '#059669' },
  { char: 'I', color: '#0891b2' },
  { char: 'T', color: '#7c3aed' },
];

export interface PhysicsCallbacks {
  onImpact?: (strength: number) => void;
  onGoal?: () => void;
  onHop?: () => void;
}

export class DeskPhysicsWorld {
  readonly world: CANNON.World;
  readonly roverBody: CANNON.Body;
  readonly letters: LetterPropState[] = [];
  readonly cones: SimplePropState[] = [];
  readonly crates: SimplePropState[] = [];
  readonly ballBody: CANNON.Body;

  private readonly groundMat: CANNON.Material;
  private readonly roverMat: CANNON.Material;
  private readonly propMat: CANNON.Material;
  private readonly ballMat: CANNON.Material;
  private readonly callbacks: PhysicsCallbacks;

  private yaw = 0; // 0 means facing -Z (north toward NASHIT letters & keyboard)
  private speed = 0;
  private steerAngle = 0;
  private wheelSpin = 0;
  private grounded = true;
  private boosting = false;
  private hopCooldown = 0;
  private spaceLaunchCooldown = 0;
  private goalScoredCooldown = 0;
  private shake = 0;

  private readonly scratchForward = new CANNON.Vec3();
  private readonly scratchRight = new CANNON.Vec3();
  private readonly scratchVel = new CANNON.Vec3();

  constructor(callbacks: PhysicsCallbacks = {}) {
    this.callbacks = callbacks;

    this.world = new CANNON.World();
    this.world.gravity.set(0, -25, 0);
    this.world.broadphase = new CANNON.SAPBroadphase(this.world);
    this.world.allowSleep = true;
    (this.world.solver as CANNON.GSSolver).iterations = 8;

    this.groundMat = new CANNON.Material('ground');
    this.roverMat = new CANNON.Material('rover');
    this.propMat = new CANNON.Material('prop');
    this.ballMat = new CANNON.Material('ball');

    this.world.addContactMaterial(
      new CANNON.ContactMaterial(this.groundMat, this.roverMat, { friction: 0.25, restitution: 0.05 })
    );
    this.world.addContactMaterial(
      new CANNON.ContactMaterial(this.groundMat, this.propMat, { friction: 0.55, restitution: 0.16 })
    );
    this.world.addContactMaterial(
      new CANNON.ContactMaterial(this.roverMat, this.propMat, { friction: 0.28, restitution: 0.35 })
    );
    this.world.addContactMaterial(
      new CANNON.ContactMaterial(this.groundMat, this.ballMat, { friction: 0.35, restitution: 0.72 })
    );
    this.world.addContactMaterial(
      new CANNON.ContactMaterial(this.roverMat, this.ballMat, { friction: 0.2, restitution: 0.85 })
    );

    // Desk floor plane
    const groundBody = new CANNON.Body({ mass: 0, material: this.groundMat });
    groundBody.addShape(new CANNON.Plane());
    groundBody.quaternion.setFromEuler(-Math.PI / 2, 0, 0);
    this.world.addBody(groundBody);

    // 4 outer wooden rim walls
    this.addStaticBox(0, 2, -DESK_HALF_D - 1, DESK_HALF_W + 2, 2, 1);
    this.addStaticBox(0, 2, DESK_HALF_D + 1, DESK_HALF_W + 2, 2, 1);
    this.addStaticBox(-DESK_HALF_W - 1, 2, 0, 1, 2, DESK_HALF_D + 2);
    this.addStaticBox(DESK_HALF_W + 1, 2, 0, 1, 2, DESK_HALF_D + 2);

    // Static desk prop pedestals (so rover bumps mug, monitor, laptop base)
    this.addStaticBox(-32.5, 2.2, -19.5, 3.2, 2.2, 1.4, 0.48); // Xsolla monitor base
    this.addStaticBox(39.5, 2.2, -13.5, 3.4, 2.2, 1.6, -0.75); // Frankfurt laptop base
    this.addStaticBox(-19.8, 2.2, -28.5, 2.2, 2.2, 2.2); // Logiciel mug pedestal
    this.addStaticBox(21.5, 2.2, -29.5, 2.2, 2.2, 2.2); // KoderLabs server block
    this.addStaticBox(38.5, 2.2, 14.5, 2.4, 2.2, 2.4); // FAST books pile

    // Goal net posts (back + left + right)
    const [gx, , gz] = GOAL_CENTER;
    this.addStaticBox(gx, 1.8, gz + 3.6, 5.2, 1.8, 0.35);
    this.addStaticBox(gx - 5.1, 1.8, gz + 1.8, 0.3, 1.8, 1.9);
    this.addStaticBox(gx + 5.1, 1.8, gz + 1.8, 0.3, 1.8, 1.9);

    // Angled jump ramps
    for (const ramp of DESK_RAMPS) {
      const b = new CANNON.Body({ mass: 0, material: this.groundMat });
      b.addShape(new CANNON.Box(new CANNON.Vec3(ramp.size[0] / 2, ramp.size[1] / 2, ramp.size[2] / 2)));
      b.position.set(ramp.position[0], ramp.position[1], ramp.position[2]);
      const qYaw = new CANNON.Quaternion().setFromEuler(0, ramp.rotationY, 0);
      const qTilt = new CANNON.Quaternion().setFromEuler(ramp.slopeX, 0, 0);
      b.quaternion.copy(qYaw.mult(qTilt));
      this.world.addBody(b);
    }

    // RC Rover arcade rigid body
    this.roverBody = new CANNON.Body({
      mass: 8,
      material: this.roverMat,
      linearDamping: 0.22,
      angularDamping: 0.88,
      position: new CANNON.Vec3(...ROVER_SPAWN),
    });
    this.roverBody.addShape(new CANNON.Box(new CANNON.Vec3(0.85, 0.62, 1.25)));
    this.roverBody.allowSleep = false;
    this.roverBody.addEventListener('collide', (e: { contact: CANNON.ContactEquation }) => {
      const impactVel = Math.abs(e.contact.getImpactVelocityAlongNormal());
      if (impactVel > 4.2) {
        const strength = Math.min(1, (impactVel - 3.5) / 14);
        this.shake = Math.min(0.45, this.shake + strength * 0.28);
        this.callbacks.onImpact?.(strength);
      }
    });
    this.world.addBody(this.roverBody);

    // 6 Giant knockable N-A-S-H-I-T letter blocks right ahead of spawn
    LETTER_SPECS.forEach((spec, idx) => {
      const x = (idx - 2.5) * 2.7;
      const y = 1.45;
      const z = 7.5;
      const size: [number, number, number] = [2.1, 2.85, 0.9];
      const body = new CANNON.Body({
        mass: 1.5,
        material: this.propMat,
        linearDamping: 0.2,
        angularDamping: 0.35,
        position: new CANNON.Vec3(x, y, z),
      });
      body.addShape(new CANNON.Box(new CANNON.Vec3(size[0] / 2, size[1] / 2, size[2] / 2)));
      this.world.addBody(body);
      this.letters.push({ char: spec.char, color: spec.color, body, homePos: [x, y, z], size });
    });

    // 12 Traffic Cones (slalom near KoderLabs + ramps)
    const coneCoords: [number, number][] = [
      [8, -17],
      [11.5, -19.5],
      [15, -17],
      [18.5, -19.5],
      [-15, 0],
      [-12, 5.5],
      [15, 0],
      [12, 5.5],
      [-8, 17],
      [8, 17],
      [-21, -8],
      [21, -8],
    ];
    coneCoords.forEach(([x, z]) => {
      const y = 0.65;
      const body = new CANNON.Body({
        mass: 0.55,
        material: this.propMat,
        linearDamping: 0.25,
        angularDamping: 0.4,
        position: new CANNON.Vec3(x, y, z),
      });
      body.addShape(new CANNON.Box(new CANNON.Vec3(0.45, 0.62, 0.45)));
      this.world.addBody(body);
      this.cones.push({ body, homePos: [x, y, z], homeYaw: 0 });
    });

    // 14 Stackable Crates arranged in 2 smashable pyramids (Xsolla & Blue Ocean)
    const buildPyramid = (cx: number, cz: number, yaw: number) => {
      const rows = [3, 2, 1]; // 6 per pyramid + 2 bonus flank crates = 14 total
      rows.forEach((count, rowIdx) => {
        for (let i = 0; i < count; i++) {
          const localX = (i - (count - 1) / 2) * 1.48;
          const x = cx + Math.cos(yaw) * localX;
          const z = cz - Math.sin(yaw) * localX;
          const y = 0.7 + rowIdx * 1.38;
          const body = new CANNON.Body({
            mass: 0.9,
            material: this.propMat,
            linearDamping: 0.22,
            angularDamping: 0.35,
            position: new CANNON.Vec3(x, y, z),
          });
          body.addShape(new CANNON.Box(new CANNON.Vec3(0.68, 0.68, 0.68)));
          body.quaternion.setFromEuler(0, yaw, 0);
          this.world.addBody(body);
          this.crates.push({ body, homePos: [x, y, z], homeYaw: yaw });
        }
      });
    };
    buildPyramid(-20.5, -16.5, 0.48);
    buildPyramid(-22.5, 16.5, -0.5);
    // 2 extra crates flanking spawn (clear of floor decals)
    [
      [-12.5, 0.7, 17.5],
      [9.5, 0.7, 17.5],
    ].forEach(([x, y, z]) => {
      const body = new CANNON.Body({
        mass: 0.9,
        material: this.propMat,
        linearDamping: 0.22,
        angularDamping: 0.35,
        position: new CANNON.Vec3(x, y, z),
      });
      body.addShape(new CANNON.Box(new CANNON.Vec3(0.68, 0.68, 0.68)));
      this.world.addBody(body);
      this.crates.push({ body, homePos: [x, y, z], homeYaw: 0.2 });
    });

    // Giant bouncy soccer ball near Contact Goal
    this.ballBody = new CANNON.Body({
      mass: 0.85,
      material: this.ballMat,
      linearDamping: 0.16,
      angularDamping: 0.25,
      position: new CANNON.Vec3(0, 1.5, 22),
    });
    this.ballBody.addShape(new CANNON.Sphere(1.4));
    this.ballBody.allowSleep = false;
    this.world.addBody(this.ballBody);
  }

  private addStaticBox(
    x: number,
    y: number,
    z: number,
    hx: number,
    hy: number,
    hz: number,
    rotY = 0
  ) {
    const b = new CANNON.Body({ mass: 0, material: this.groundMat });
    b.addShape(new CANNON.Box(new CANNON.Vec3(hx, hy, hz)));
    b.position.set(x, y, z);
    if (rotY !== 0) {
      b.quaternion.setFromEuler(0, rotY, 0);
    }
    this.world.addBody(b);
  }

  get roverYaw(): number {
    return this.yaw;
  }

  get roverSpeed(): number {
    return this.speed;
  }

  get roverSteer(): number {
    return this.steerAngle;
  }

  get roverWheelSpin(): number {
    return this.wheelSpin;
  }

  get isBoosting(): boolean {
    return this.boosting;
  }

  get isGrounded(): boolean {
    return this.grounded;
  }

  get cameraShake(): number {
    return this.shake;
  }

  launchFromSpacebar(): boolean {
    if (this.spaceLaunchCooldown > 0) return false;
    this.spaceLaunchCooldown = 0.85;
    this.roverBody.velocity.y = 14.5;
    this.grounded = false;
    this.shake = Math.min(0.4, this.shake + 0.22);
    this.callbacks.onHop?.();
    return true;
  }

  step(rawDt: number, input: DriveInput) {
    const dt = Math.min(rawDt, 0.05);
    this.hopCooldown = Math.max(0, this.hopCooldown - dt);
    this.spaceLaunchCooldown = Math.max(0, this.spaceLaunchCooldown - dt);
    this.goalScoredCooldown = Math.max(0, this.goalScoredCooldown - dt);
    this.shake = Math.max(0, this.shake - dt * 1.45);

    const b = this.roverBody;
    this.grounded = b.position.y < 1.95 && Math.abs(b.velocity.y) < 3.6;

    // Forward direction on XZ plane (yaw=0 -> facing -Z)
    const fx = -Math.sin(this.yaw);
    const fz = -Math.cos(this.yaw);
    this.scratchForward.set(fx, 0, fz);
    this.scratchRight.set(Math.cos(this.yaw), 0, -Math.sin(this.yaw));

    // Steering input
    const steerInput = (input.left ? 1 : 0) - (input.right ? 1 : 0);
    this.steerAngle += (steerInput * 0.55 - this.steerAngle) * Math.min(1, 10 * dt);

    const forwardVel = b.velocity.x * fx + b.velocity.z * fz;
    this.speed = forwardVel;
    this.boosting = input.boost && input.forward;

    // Smooth steering responsive at low speed and inverted in reverse
    const throttle = (input.forward ? 1 : 0) - (input.backward ? 1 : 0);
    const dirSign = forwardVel < -0.6 ? -1 : 1;
    if (steerInput !== 0 && (Math.abs(forwardVel) > 0.35 || throttle !== 0)) {
      const turnRate = 2.65 * (0.55 + Math.min(0.75, Math.abs(forwardVel) / 14));
      this.yaw += steerInput * turnRate * dirSign * dt;
    }

    // Drive acceleration
    const maxSpeed = this.boosting ? 28.5 : 19.5;
    const accel = this.boosting ? 56 : 36;
    if (throttle !== 0) {
      const targetSpeed = throttle > 0 ? maxSpeed : -12.5;
      const push = (targetSpeed - forwardVel) > 0 ? 1 : -1;
      if ((throttle > 0 && forwardVel < maxSpeed) || (throttle < 0 && forwardVel > -12.5)) {
        b.velocity.x += fx * accel * throttle * dt * (Math.abs(push) || 1);
        b.velocity.z += fz * accel * throttle * dt * (Math.abs(push) || 1);
      }
    }

    // Lateral tire grip (cancels excessive ice-skating sideways drift)
    this.scratchVel.set(b.velocity.x, 0, b.velocity.z);
    const sideVel = this.scratchVel.dot(this.scratchRight);
    const grip = this.grounded ? 7.2 : 1.5;
    b.velocity.x -= this.scratchRight.x * sideVel * Math.min(1, grip * dt);
    b.velocity.z -= this.scratchRight.z * sideVel * Math.min(1, grip * dt);

    // Spacebar bunny hop
    if (input.hop && this.grounded && this.hopCooldown <= 0) {
      this.hopCooldown = 0.5;
      b.velocity.y = 9.2;
      this.grounded = false;
      this.callbacks.onHop?.();
    }

    // Keep rover chassis oriented cleanly upright along yaw
    const targetQ = new CANNON.Quaternion().setFromEuler(0, this.yaw, 0);
    b.quaternion.slerp(targetQ, Math.min(1, 12 * dt), b.quaternion);
    b.angularVelocity.x *= 0.6;
    b.angularVelocity.z *= 0.6;

    this.wheelSpin += forwardVel * dt * 1.65;

    this.world.step(1 / 60, dt, 3);

    // Safety floor clamp
    if (b.position.y < 0.65) {
      b.position.y = 0.65;
      if (b.velocity.y < 0) b.velocity.y = 0;
    }

    // Goal detection for the giant soccer ball
    const bp = this.ballBody.position;
    if (
      this.goalScoredCooldown <= 0 &&
      Math.abs(bp.x - GOAL_CENTER[0]) < 4.7 &&
      bp.z > GOAL_CENTER[2] + 0.1 &&
      bp.z < GOAL_CENTER[2] + 3.6 &&
      bp.y < 3.6
    ) {
      this.goalScoredCooldown = 3.0;
      this.shake = 0.3;
      this.callbacks.onGoal?.();
      // Reset ball back to center spot after a celebratory kickout
      setTimeout(() => {
        this.ballBody.position.set(0, 2.2, 22);
        this.ballBody.velocity.set(0, 2, -2);
        this.ballBody.angularVelocity.set(0, 0, 0);
      }, 1200);
    }
  }

  teleportRover(x: number, z: number, yaw = 0) {
    this.roverBody.position.set(x, 1.1, z);
    this.roverBody.velocity.set(0, 0, 0);
    this.roverBody.angularVelocity.set(0, 0, 0);
    this.yaw = yaw;
    this.roverBody.quaternion.setFromEuler(0, yaw, 0);
    this.speed = 0;
  }

  resetAll() {
    this.teleportRover(ROVER_SPAWN[0], ROVER_SPAWN[2], 0);

    for (const l of this.letters) {
      l.body.position.set(...l.homePos);
      l.body.velocity.set(0, 0, 0);
      l.body.angularVelocity.set(0, 0, 0);
      l.body.quaternion.set(0, 0, 0, 1);
      l.body.wakeUp();
    }
    for (const c of this.cones) {
      c.body.position.set(...c.homePos);
      c.body.velocity.set(0, 0, 0);
      c.body.angularVelocity.set(0, 0, 0);
      c.body.quaternion.setFromEuler(0, c.homeYaw, 0);
      c.body.wakeUp();
    }
    for (const cr of this.crates) {
      cr.body.position.set(...cr.homePos);
      cr.body.velocity.set(0, 0, 0);
      cr.body.angularVelocity.set(0, 0, 0);
      cr.body.quaternion.setFromEuler(0, cr.homeYaw, 0);
      cr.body.wakeUp();
    }
    this.ballBody.position.set(0, 1.5, 22);
    this.ballBody.velocity.set(0, 0, 0);
    this.ballBody.angularVelocity.set(0, 0, 0);
  }
}
