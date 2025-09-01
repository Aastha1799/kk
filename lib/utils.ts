import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { z } from "zod"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Utility to get default values from a Zod schema
export function getSchemaDefaultValues<T extends z.ZodSchema>(schema: T): z.infer<T> {
  if (schema instanceof z.ZodObject) {
    const defaultValues: { [key: string]: unknown } = {}
    for (const key in schema.shape) {
      defaultValues[key] = getSchemaDefaultValues(schema.shape[key])
    }
    return defaultValues as z.infer<T>
  } else if (schema instanceof z.ZodArray) {
    // If it's an array, return an empty array. If the array has a min(1) constraint,
    // we might want to add a default item, but for general default values, empty is safer.
    // For now, returning an empty array.
    const elementSchema = (schema._def as z.ZodArrayDef).type;
    if (elementSchema instanceof z.ZodObject) {
      // If array elements are objects, provide one default object to ensure structure
      return [getSchemaDefaultValues(elementSchema)] as z.infer<T>;
    }
    return [] as z.infer<T>;
  } else if (schema instanceof z.ZodString) {
    return "" as z.infer<T>
  } else if (schema instanceof z.ZodNumber) {
    return 0 as z.infer<T>
  } else if (schema instanceof z.ZodBoolean) {
    return false as z.infer<T>
  } else if (schema instanceof z.ZodEnum) {
    return schema.options[0] as z.infer<T>
  } else if (schema instanceof z.ZodOptional || schema instanceof z.ZodNullable) {
    // For optional/nullable, return undefined to signify absence
    return undefined as z.infer<T>
  } else if (schema instanceof z.ZodUnion) {
    // For unions, try to get default from the first type that is not optional/nullable
    const nonOptionalOption = (schema._def as z.ZodUnionDef).options.find(option => !(option instanceof z.ZodOptional || option instanceof z.ZodNullable));
    return getSchemaDefaultValues(nonOptionalOption || (schema._def as z.ZodUnionDef).options[0]) as z.infer<T>;
  } else if (schema instanceof z.ZodLiteral) {
    return schema.value as z.infer<T>
  } else if (schema instanceof z.ZodDate) {
    return new Date() as z.infer<T>;
  }
  // Fallback for unsupported types or complex refinements
  return undefined as z.infer<T>
}

