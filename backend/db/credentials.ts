export function getDatabaseCredentials(purpose: string) {
  function requiredEnvironmentVariable(name: string): string {
    const value = process.env[name]?.trim();
    if (!value) {
      throw new Error(`La variable de entorno ${name} es obligatoria para ${purpose}`);
    }
    return value;
  }

  return {
    host: requiredEnvironmentVariable('DB_HOST'),
    port: Number(process.env.DB_PORT) || 5432,
    user: requiredEnvironmentVariable('DB_USERNAME'),
    password: requiredEnvironmentVariable('PASSWORD'),
    database: requiredEnvironmentVariable('DATABASE'),
  };
}
