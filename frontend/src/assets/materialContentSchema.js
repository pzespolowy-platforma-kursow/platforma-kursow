export const contentSchema = {
  type: "object",
  properties: {
    points: {type: "integer"},
    difficulty: {
        type: "object",
        properties:{
            id:{type:"integer"},
            name:{type:"string"}
        }
    },
    elements:{
        type: "array",
        items:{
            type:"object",
            properties:{
                id:{type:"integer"},
                title:{type: "string"},
                content:{type: "string"}
            },
        },
        minItems: 1
    }
  },
  required: ["elements","difficulty","points"],
  additionalProperties: false,
}