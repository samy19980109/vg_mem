/**
 * Read JSON from stdin
 */

export async function readJsonFromStdin(): Promise<any> {
  return new Promise((resolve, reject) => {
    let data = '';

    process.stdin.setEncoding('utf8');

    process.stdin.on('data', (chunk) => {
      data += chunk;
    });

    process.stdin.on('end', () => {
      try {
        const json = JSON.parse(data);
        resolve(json);
      } catch (error) {
        reject(new Error(`Failed to parse JSON from stdin: ${error}`));
      }
    });

    process.stdin.on('error', reject);
  });
}
