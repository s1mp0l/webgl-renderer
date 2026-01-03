/**
 * OBJ File Loader
 * 
 * Loads 3D models in Wavefront OBJ format
 */

interface OBJData {
  positions: number[];
  normals: number[];
  uvs: number[];
  indices: number[];
}

export class OBJLoader {
  /**
   * Load an OBJ file from a URL
   * @param url URL to the OBJ file
   * @returns Promise that resolves with the parsed OBJ data
   */
  public static async loadFromURL(url: string): Promise<OBJData> {
    try {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Failed to load OBJ file: ${response.statusText}`);
      }
      const text = await response.text();
      return this.parse(text);
    } catch (error) {
      console.error('Error loading OBJ file:', error);
      throw error;
    }
  }

  /**
   * Parse OBJ file content
   * @param objText Content of the OBJ file
   * @returns Parsed OBJ data
   */
  public static parse(objText: string): OBJData {
    // Arrays to store the parsed data
    const positions: number[] = [];
    const normals: number[] = [];
    const uvs: number[] = [];
    const indices: number[] = [];

    // Temporary arrays to store the raw data from the OBJ file
    const tempPositions: number[] = [];
    const tempNormals: number[] = [];
    const tempUVs: number[] = [];
    
    // Map to keep track of unique vertices
    const uniqueVertices: Map<string, number> = new Map();
    const indexCounter = { value: 0 }; // Use object to pass by reference

    // Split the file into lines
    const lines = objText.split('\n');

    // Process each line
    for (const line of lines) {
      const parts = line.trim().split(/\s+/);
      
      if (parts.length === 0 || parts[0] === '') {
        continue; // Skip empty lines
      }

      const prefix = parts[0];

      if (prefix === 'v') {
        // Vertex position
        tempPositions.push(
          parseFloat(parts[1]),
          parseFloat(parts[2]),
          parseFloat(parts[3])
        );
      } else if (prefix === 'vn') {
        // Vertex normal
        tempNormals.push(
          parseFloat(parts[1]),
          parseFloat(parts[2]),
          parseFloat(parts[3])
        );
      } else if (prefix === 'vt') {
        // Texture coordinates
        tempUVs.push(
          parseFloat(parts[1]),
          parseFloat(parts[2])
        );
      } else if (prefix === 'f') {
        // Face definition
        // OBJ format: f v1/vt1/vn1 v2/vt2/vn2 v3/vt3/vn3
        // or: f v1//vn1 v2//vn2 v3//vn3
        // or: f v1/vt1 v2/vt2 v3/vt3
        // or: f v1 v2 v3
        
        // Handle triangles (3 vertices) and quads (4 vertices)
        const vertexCount = parts.length - 1;
        
        // Convert quads to triangles
        for (let i = 1; i <= vertexCount - 2; i++) {
          // Process vertices for the current triangle
          this.processVertex(parts[1], tempPositions, tempUVs, tempNormals, positions, uvs, normals, indices, uniqueVertices, indexCounter);
          this.processVertex(parts[i + 1], tempPositions, tempUVs, tempNormals, positions, uvs, normals, indices, uniqueVertices, indexCounter);
          this.processVertex(parts[i + 2], tempPositions, tempUVs, tempNormals, positions, uvs, normals, indices, uniqueVertices, indexCounter);
        }
      }
    }

    // If there are no normals, generate flat normals
    if (normals.length === 0) {
      this.generateFlatNormals(positions, indices, normals);
    }

    // If there are no UVs, generate simple UVs
    if (uvs.length === 0) {
      this.generateSimpleUVs(positions, uvs);
    }

    return {
      positions,
      normals,
      uvs,
      indices
    };
  }

  /**
   * Process a vertex from the OBJ file
   */
  private static processVertex(
    vertexString: string,
    tempPositions: number[],
    tempUVs: number[],
    tempNormals: number[],
    positions: number[],
    uvs: number[],
    normals: number[],
    indices: number[],
    uniqueVertices: Map<string, number>,
    indexCounter: { value: number }
  ): void {
    // Parse the vertex indices
    const vertexParts = vertexString.split('/');
    
    // OBJ indices are 1-based, convert to 0-based
    const positionIndex = parseInt(vertexParts[0]) - 1;
    const uvIndex = vertexParts.length > 1 && vertexParts[1] !== '' ? parseInt(vertexParts[1]) - 1 : -1;
    const normalIndex = vertexParts.length > 2 ? parseInt(vertexParts[2]) - 1 : -1;
    
    // Create a unique key for this vertex
    const key = `${positionIndex}/${uvIndex}/${normalIndex}`;
    
    // Check if we've already processed this vertex
    if (uniqueVertices.has(key)) {
      // If we have, just add the index
      indices.push(uniqueVertices.get(key)!);
      return;
    }
    
    // Otherwise, add the vertex data to our arrays
    // Position (always present)
    positions.push(
      tempPositions[positionIndex * 3],
      tempPositions[positionIndex * 3 + 1],
      tempPositions[positionIndex * 3 + 2]
    );
    
    // UV coordinates (might be missing)
    if (uvIndex >= 0) {
      uvs.push(
        tempUVs[uvIndex * 2],
        tempUVs[uvIndex * 2 + 1]
      );
    }
    
    // Normals (might be missing)
    if (normalIndex >= 0) {
      normals.push(
        tempNormals[normalIndex * 3],
        tempNormals[normalIndex * 3 + 1],
        tempNormals[normalIndex * 3 + 2]
      );
    }
    
    // Add the index to our indices array
    indices.push(indexCounter.value);
    
    // Store this vertex in our map
    uniqueVertices.set(key, indexCounter.value);
    
    // Increment the current index
    indexCounter.value++;
  }

  /**
   * Generate flat normals for a mesh without normals
   */
  private static generateFlatNormals(positions: number[], indices: number[], normals: number[]): void {
    // Ensure normals array is the right size
    normals.length = positions.length;
    normals.fill(0);
    
    // For each triangle
    for (let i = 0; i < indices.length; i += 3) {
      const i0 = indices[i] * 3;
      const i1 = indices[i + 1] * 3;
      const i2 = indices[i + 2] * 3;
      
      // Get the vertices of the triangle
      const v0 = [positions[i0], positions[i0 + 1], positions[i0 + 2]];
      const v1 = [positions[i1], positions[i1 + 1], positions[i1 + 2]];
      const v2 = [positions[i2], positions[i2 + 1], positions[i2 + 2]];
      
      // Calculate the normal
      const edge1 = [v1[0] - v0[0], v1[1] - v0[1], v1[2] - v0[2]];
      const edge2 = [v2[0] - v0[0], v2[1] - v0[1], v2[2] - v0[2]];
      
      // Cross product
      const normal = [
        edge1[1] * edge2[2] - edge1[2] * edge2[1],
        edge1[2] * edge2[0] - edge1[0] * edge2[2],
        edge1[0] * edge2[1] - edge1[1] * edge2[0]
      ];
      
      // Normalize
      const length = Math.sqrt(normal[0] * normal[0] + normal[1] * normal[1] + normal[2] * normal[2]);
      if (length > 0) {
        normal[0] /= length;
        normal[1] /= length;
        normal[2] /= length;
      }
      
      // Add the normal to each vertex of the triangle
      normals[i0] += normal[0];
      normals[i0 + 1] += normal[1];
      normals[i0 + 2] += normal[2];
      
      normals[i1] += normal[0];
      normals[i1 + 1] += normal[1];
      normals[i1 + 2] += normal[2];
      
      normals[i2] += normal[0];
      normals[i2 + 1] += normal[1];
      normals[i2 + 2] += normal[2];
    }
    
    // Normalize all normals
    for (let i = 0; i < normals.length; i += 3) {
      const length = Math.sqrt(normals[i] * normals[i] + normals[i + 1] * normals[i + 1] + normals[i + 2] * normals[i + 2]);
      if (length > 0) {
        normals[i] /= length;
        normals[i + 1] /= length;
        normals[i + 2] /= length;
      }
    }
  }

  /**
   * Generate simple UV coordinates for a mesh without UVs
   */
  private static generateSimpleUVs(positions: number[], uvs: number[]): void {
    // Find the bounding box
    let minX = Infinity;
    let maxX = -Infinity;
    let minZ = Infinity;
    let maxZ = -Infinity;
    
    for (let i = 0; i < positions.length; i += 3) {
      minX = Math.min(minX, positions[i]);
      maxX = Math.max(maxX, positions[i]);
      minZ = Math.min(minZ, positions[i + 2]);
      maxZ = Math.max(maxZ, positions[i + 2]);
    }
    
    const width = maxX - minX;
    const depth = maxZ - minZ;
    
    // Generate UVs based on X and Z coordinates
    for (let i = 0; i < positions.length; i += 3) {
      const u = (positions[i] - minX) / width;
      const v = (positions[i + 2] - minZ) / depth;
      uvs.push(u, v);
    }
  }
}

// Export the OBJData interface
export type { OBJData };
