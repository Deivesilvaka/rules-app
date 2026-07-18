import {
  registerDecorator,
  ValidationOptions,
} from 'class-validator';

const TECHNOLOGY_NAME_REGEX = /^[\p{L}\d][\p{L}\d .+#-]{0,49}$/u;

export function IsTechnologyName(validationOptions?: ValidationOptions) {
  return function (object: Object, propertyName: string) {
    registerDecorator({
      name: 'isTechnologyName',
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      validator: {
        validate(value: unknown) {
          return typeof value === 'string' && TECHNOLOGY_NAME_REGEX.test(value);
        },
        defaultMessage() {
          return `${propertyName} must contain only letters, numbers, spaces and . + # - characters (max 50 chars)`;
        },
      },
    });
  };
}
