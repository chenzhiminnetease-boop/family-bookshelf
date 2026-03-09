// 开发环境使用简单密码验证（生产环境应使用bcrypt）
export async function hashPassword(password: string): Promise<string> {
  // 简单哈希，仅用于开发
  return `hash_${Buffer.from(password).toString('base64')}`;
}

export async function comparePassword(password: string, hash: string): Promise<boolean> {
  const hashed = await hashPassword(password);
  return hashed === hash;
}
