export enum Role {
  Admin = 'admin',
  Manager = 'manager',
  User = 'user',
}

export enum Action {
  Manage = 'manage', // Special action that represents "any action"
  Create = 'create',
  Read = 'read',
  Update = 'update',
  Delete = 'delete',
}
